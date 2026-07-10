# Licensing Guide

This guide is operational guidance, not legal advice.

## Repository Code

Original code and documentation in this starter are available under the MIT License in `LICENSE`.

## Dependencies

Dependencies retain their own licenses. In particular, the pinned Remotion 4.0.487 packages do not all use MIT terms. The lockfile reports a mixture including the Remotion License, package-specific license files, MIT, and an `UNLICENSED` marker for `@remotion/transitions`.

Remotion's published license allows specified individuals and eligible organizations to use it for video creation and requires a company license for organizations outside the free-license criteria. Eligibility and terms can change; review the license shipped with the installed version and <https://www.remotion.dev/license> before production or commercial use.

See `THIRD_PARTY_NOTICES.md` and `package-lock.json` for the direct and resolved dependency record.

## Media And Fonts

Code licensing does not grant rights to footage, images, music, voices, fonts, logos, or trademarks. Before ingesting an asset, record:

- source URL or acquisition record
- creator and rights holder
- applicable license or written permission
- required attribution
- territory, duration, audience, and commercial-use limits
- modification, synthetic-media, or model-release restrictions
- acquisition date and the accepted file's SHA-256 digest

Store provenance in a tracked project record, not only beside ignored media. Do not commit licensed source files unless redistribution is allowed.

## AI-Generated Material

Review the generation provider's terms, training/input permissions, output ownership, publicity rights, and disclosure requirements. Do not upload confidential or third-party media to a model without authorization. Preserve enough job metadata to audit the accepted output without recording secrets.

## Distribution Checklist

1. Confirm the organization is licensed to use the pinned Remotion version.
2. Review licenses and notices for bundled or redistributed dependencies.
3. Verify rights and attribution for every visible and audible asset.
4. Confirm releases for identifiable people, voices, brands, and locations where required.
5. Include required notices with the distributed product or deliverable.
6. Re-run the review whenever dependencies or assets change.
