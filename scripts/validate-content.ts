import fs from 'node:fs/promises';
import path from 'node:path';
import { ZodError } from 'zod';
import {
  ArtworkSchema,
  ExhibitionSchema,
  ArtistProfileSchema,
  SiteSettingsSchema,
} from '../lib/schemas.ts';

function formatValidationError(err: unknown): unknown {
  if (err instanceof ZodError) {
    return err.issues;
  }
  if (err instanceof Error) {
    return err.message;
  }
  return String(err);
}

async function pathExists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function validateAllContent() {
  console.log('🔍 [SCHEMA_GATE] Validating all content records against Zod schemas...\n');
  const baseDir = process.cwd();
  let errorsCount = 0;

  // 0. Security invariant: Keystatic route must stay fail-closed
  const keystaticRoutePath = path.join(baseDir, 'app', 'api', 'keystatic', '[...params]', 'route.ts');
  if (await pathExists(keystaticRoutePath)) {
    const routeSrc = await fs.readFile(keystaticRoutePath, 'utf8');
    const forbidden = ["includes('session')", "includes('keystatic-')", 'x-unauthenticated'];
    const securityChecks: Array<[string, boolean]> = [
      ['uses timingSafeEqual', routeSrc.includes('timingSafeEqual')],
      ['guards GET', /export\s+async\s+function\s+GET[\s\S]*?isAuthorized\(/.test(routeSrc)],
      ['guards POST', /export\s+async\s+function\s+POST[\s\S]*?isAuthorized\(/.test(routeSrc)],
      ['no weak substring checks', !forbidden.some((f) => routeSrc.includes(f))],
      ['does not export raw handler GET', !/export\s+const\s+GET\s*=\s*keystaticHandler/.test(routeSrc)],
    ];
    for (const [label, ok] of securityChecks) {
      if (ok) {
        console.log(`  ✓ [SECURITY] keystatic route ${label}`);
      } else {
        console.error(`  ❌ [SECURITY_INVARIANT] keystatic route violates: ${label}`);
        errorsCount++;
      }
    }
  } else {
    console.error('  ❌ [SECURITY_INVARIANT] keystatic route file missing');
    errorsCount++;
  }

  // 1. Artworks
  const artworksDir = path.join(baseDir, 'content', 'artworks');
  if (await pathExists(artworksDir)) {
    const dirEntries = await fs.readdir(artworksDir);
    const files = dirEntries.filter((f) => f.endsWith('.json'));
    console.log(`Checking ${files.length} artworks in ${artworksDir}...`);

    // Asynchronously batch file reads outside the validation loop
    const artworkRecords = await Promise.all(
      files.map(async (file) => {
        const fullPath = path.join(artworksDir, file);
        const content = await fs.readFile(fullPath, 'utf8');
        return { file, content };
      })
    );

    for (const { file, content } of artworkRecords) {
      try {
        const raw: unknown = JSON.parse(content);
        const artwork = ArtworkSchema.parse(raw);
        console.log(`  ✓ [ARTWORK] ${file} (${artwork.title}) -> Valid`);
      } catch (err: unknown) {
        console.error(`  ❌ [ARTWORK_SCHEMA_ERROR] in ${file}:`, formatValidationError(err));
        errorsCount++;
      }
    }
  }

  // 2. Exhibitions
  const exhibitionsDir = path.join(baseDir, 'content', 'exhibitions');
  if (await pathExists(exhibitionsDir)) {
    const dirEntries = await fs.readdir(exhibitionsDir);
    const files = dirEntries.filter((f) => f.endsWith('.json'));
    console.log(`\nChecking ${files.length} exhibitions in ${exhibitionsDir}...`);

    // Asynchronously batch file reads outside the validation loop
    const exhibitionRecords = await Promise.all(
      files.map(async (file) => {
        const fullPath = path.join(exhibitionsDir, file);
        const content = await fs.readFile(fullPath, 'utf8');
        return { file, content };
      })
    );

    for (const { file, content } of exhibitionRecords) {
      try {
        const raw: unknown = JSON.parse(content);
        const exhibition = ExhibitionSchema.parse(raw);
        console.log(`  ✓ [EXHIBITION] ${file} (${exhibition.title}) -> Valid`);
      } catch (err: unknown) {
        console.error(`  ❌ [EXHIBITION_SCHEMA_ERROR] in ${file}:`, formatValidationError(err));
        errorsCount++;
      }
    }
  }

  // 3. Settings Singletons
  const settingsDir = path.join(baseDir, 'content', 'settings');
  if (await pathExists(settingsDir)) {
    console.log(`\nChecking settings singletons in ${settingsDir}...`);
    // Artist profile
    const profilePath = path.join(settingsDir, 'artist-profile.json');
    if (await pathExists(profilePath)) {
      try {
        const raw: unknown = JSON.parse(await fs.readFile(profilePath, 'utf8'));
        ArtistProfileSchema.parse(raw);
        console.log(`  ✓ [SINGLETON] artist-profile.json -> Valid`);
      } catch (err: unknown) {
        console.error(`  ❌ [PROFILE_SCHEMA_ERROR]:`, formatValidationError(err));
        errorsCount++;
      }
    }

    // Site settings
    const settingsPath = path.join(settingsDir, 'site-settings.json');
    if (await pathExists(settingsPath)) {
      try {
        const raw: unknown = JSON.parse(await fs.readFile(settingsPath, 'utf8'));
        SiteSettingsSchema.parse(raw);
        console.log(`  ✓ [SINGLETON] site-settings.json -> Valid`);
      } catch (err: unknown) {
        console.error(`  ❌ [SETTINGS_SCHEMA_ERROR]:`, formatValidationError(err));
        errorsCount++;
      }
    }
  }

  if (errorsCount > 0) {
    console.error(`\n❌ [FAILED] Found ${errorsCount} schema validation errors.`);
    process.exit(1);
  } else {
    console.log('\n✅ [PASSED] All content files are strictly valid against Zod contracts.');
  }
}

validateAllContent().catch((err: unknown) => {
  console.error('Fatal error during content validation:', err);
  process.exit(1);
});
