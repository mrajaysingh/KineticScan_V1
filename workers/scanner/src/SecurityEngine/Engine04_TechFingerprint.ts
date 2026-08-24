import { BaseEngine, EngineContext } from './BaseEngine';
import { EngineResult, SkipReason } from '@skyber/shared';
import { HttpResponse, extractTechnologies, TechIndicator } from '@skyber/scanner-core';
import { evaluateTechnology } from '@skyber/security-rules';

// ENG-04: TECHNOLOGY FINGERPRINTING
// Runs after ENG-01 completes. Requires the HttpResponse artifact.
// Provides the TechIndicator[] artifact to ENG-06 (Vulnerability Intel).

export interface Engine04Result extends EngineResult {
  techList?: TechIndicator[];
}

export class Engine04_TechFingerprint extends BaseEngine {
  readonly engineCode = 'ENG-04' as const;
  readonly timeoutMs = 15_000;

  async executeWithResponse(
    ctx: EngineContext,
    httpResponse: HttpResponse,
  ): Promise<Engine04Result> {
    // Store the httpResponse on ctx for BaseEngine's `execute` to call `run`
    (ctx as any)._httpResponse = httpResponse;
    return this.execute(ctx) as Promise<Engine04Result>;
  }

  protected async run(ctx: EngineContext): Promise<Engine04Result> {
    const { logger } = ctx;
    const httpResponse: HttpResponse = (ctx as any)._httpResponse;
    let findingCount = 0;

    if (!httpResponse) {
      return { status: 'SKIPPED', skipReason: 'DEPENDENCY_FAILED' as SkipReason, findingCount: 0 };
    }

    await logger.log('ENG-04', 'INFO', 'TECH_ANALYSIS_START', 'Analyzing HTTP response for technology signatures');

    const techList = extractTechnologies(httpResponse);

    if (techList.length === 0) {
      await logger.log('ENG-04', 'INFO', 'TECH_NONE_DETECTED', 'No technology signatures identified in response');
    }

    // ── Log each detected technology ───────────────────────────────────────────
    for (const tech of techList) {
      await logger.log('ENG-04', 'OK', 'TECHNOLOGY_DETECTED', 'Technology identified', {
        name: tech.name,
        category: tech.category,
        version: tech.version ?? null,
        confidence: tech.confidence,
      });

      // ── Persist to Technology table ─────────────────────────────────────────
      try {
        await (ctx.logger as any).prisma.technology.create({
          data: {
            scan_id: ctx.scanId,
            name: tech.name,
            category: tech.category,
            version: tech.version ?? null,
            confidence: tech.confidence,
          },
        });
      } catch (_) {
        // Silently ignore duplicate tech insertions on retry
      }
    }

    await logger.log('ENG-04', 'INFO', 'TECH_EVALUATION_START',
      `Evaluating ${techList.length} detected technologies against security rules`,
      { technologyCount: techList.length }
    );

    // ── Evaluate and persist findings ──────────────────────────────────────────
    const techFindings = evaluateTechnology(techList);
    for (const finding of techFindings) {
      await logger.persistFinding('ENG-04', finding, ctx.url, finding.rule_id);
      findingCount++;
    }

    // ── Store artifact for ENG-06 consumption ──────────────────────────────────
    await logger.storeArtifact('ENG-04', 'TECHNOLOGY_LIST', techList);

    return {
      status: 'COMPLETED',
      findingCount,
      artifact: techList,
    };
  }
}
