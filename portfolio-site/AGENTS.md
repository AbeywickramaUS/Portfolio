<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Developer Log Rule

**After every code change**, you MUST update `developerlog.md` with a new entry following the existing format:
- Version number (semver: patch for fixes, minor for features, major for breaking changes)
- Date
- Description of what changed and why
- Files Created / Modified / Deleted
- Rollback instructions
- Update the **Current File Structure** section if files were added or removed
- Update the **Last updated** date at the bottom

Never skip this step. The developer log is the canonical record of all changes to this project.
