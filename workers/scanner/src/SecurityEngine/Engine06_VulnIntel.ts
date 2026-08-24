import { BaseEngine, EngineContext } from './BaseEngine';
import { EngineResult, SkipReason } from '@skyber/shared';
import { TechIndicator, checkVulnerabilities } from '@skyber/scanner-core';
import { evaluateOsvVulnerabilities } from '@skyber/security-rules';

// ENG-06: VULNERABILITY INTELLIGENCE
// Runs after ENG-04 completes. Depends on ENG-04's technology list.
// Queries OSV.dev for known CVEs matching detected technology versions.
// Renamed from "Exposure" to accurately describe what it does.

export class Engine06_VulnIntel extends BaseEngine {
  readonly engineCode = 'ENG-06' as const;
  readonly timeoutMs = 30_000;

  async executeWithTechList(ctx: EngineContext, techList: TechIndicator[]): Promise<EngineResult> {
    (ctx as any)._techList = techList;
    return this.execute(ctx);
  }

  protected async run(ctx: EngineContext): Promise<EngineResult> {
    const { url, logger } = ctx;
    const techList: TechIndicator[] = (ctx as any)._techList;
    let findingCount = 0;

    if (!techList || techList.length === 0) {
      await logger.log('ENG-06', 'INFO', 'VULN_NO_TARGETS',
        'No versioned technologies detected — vulnerability intelligence skipped',
        { reason: 'No technologies with version information available' }
      );
      return { status: 'COMPLETED', findingCount: 0 };
    }

    // Filter to only technologies with known versions (OSV needs a version)
    const versionedTech = techList.filter(t => !!t.version);

    await logger.log('ENG-06', 'INFO', 'VULN_INTEL_START',
      'Querying vulnerability intelligence databases',
      {
        totalTechnologies: techList.length,
        withVersion: versionedTech.length,
        source: 'OSV.dev',
        note: 'Known vulnerabilities for confidently detected client-side dependencies'
      }
    );

    // ── Query OSV.dev for each versioned technology ────────────────────────────
    for (const tech of versionedTech) {
      await logger.log('ENG-06', 'INFO', 'VULN_QUERY_START',
        `Querying vulnerability database for detected dependency`,
        { name: tech.name, version: tech.version }
      );

      const vulns = await checkVulnerabilities(tech.name, tech.version!);

      if (vulns.length === 0) {
        await logger.log('ENG-06', 'OK', 'VULN_NONE_FOUND',
          'No known vulnerabilities found for this version',
          { name: tech.name, version: tech.version }
        );
        continue;
      }

      await logger.log('ENG-06', 'WARN', 'VULN_RECORDS_FOUND',
        `Known vulnerabilities identified for dependency`,
        { name: tech.name, version: tech.version, count: vulns.length }
      );

      // Log each CVE with structured metadata (never raw vuln details in message)
      for (const vuln of vulns) {
        const cveId = vuln.aliases?.find(a => a.startsWith('CVE-')) ?? vuln.id;
        const severity = (vuln.database_specific?.severity as string | undefined) ?? 'UNKNOWN';

        await logger.log('ENG-06', 'WARN', 'VULNERABILITY_RECORD_FOUND',
          'Known vulnerability identified',
          { cveId, severity, packageName: tech.name, affectedVersion: tech.version }
        );
      }

      // ── Evaluate and persist findings ────────────────────────────────────────
      const vulnFindings = evaluateOsvVulnerabilities(tech.name, tech.version!, vulns);
      for (const finding of vulnFindings) {
        const cveEvidence = vulns.find(v => v.id === finding.id || v.aliases?.includes(finding.id))?.id ?? finding.id;
        await logger.persistFinding('ENG-06', finding, url, cveEvidence, {
          packageName: tech.name,
          detectedVersion: tech.version,
          osvId: cveEvidence,
        });
        findingCount++;
      }
    }

    return { status: 'COMPLETED', findingCount };
  }
}
