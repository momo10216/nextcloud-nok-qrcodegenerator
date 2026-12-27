# Nextcloud URL QR Generator

## Include other context
- If file LOCAL_CONTEXT.md exists include this context.

## Agreed product requirements

- The app generates QR codes from URLs.
- Generated QR codes can be downloaded as PNG and SVG.
- The QR code can include either a logo or text in its center.
- The QR code color is configurable; the default is black.
- Color customization applies to the QR foreground only.
- Users provide a logo by uploading an image.
- The minimum supported Nextcloud version is 32.
- Use Vue for the frontend.
- Use PHP for the backend.

## Proposed MVP defaults

These were suggested during planning but have not been explicitly confirmed:

- Generate one QR code at a time.
- Show an in-app preview.
- Do not save URLs or generation history.
- Generate QR codes within the app rather than sending URLs to a third-party service.
- Validate the URL and show an error for invalid input.

## Implementation considerations

- Keep center content small and use appropriate QR error correction so codes remain scannable.
- Apply the chosen color and center content consistently to both PNG and SVG downloads.
- Logo uploads accept PNG, JPEG, or WebP files up to 2 MB; center text is limited to 12 characters.
- Generate QR codes locally in the browser; validate URLs in the PHP backend without storing them.
- Use a 320 px output size for the MVP.

## Security requirements

- Accept only HTTP and HTTPS URLs, validate them in both the frontend and PHP backend, and enforce a maximum URL length.
- Do not persist URLs or send them to third-party QR-generation services.
- Keep uploaded images client-side; allow only PNG, JPEG, and WebP files up to 2 MB.
- Escape user-provided center text before embedding it in SVG; do not render user input as HTML.
- Keep the URL-validation POST route CSRF-protected and send the Nextcloud request token.
- Update relevant security tests whenever input handling or output generation changes.

## Security review

- An app-scoped OWASP Top 10 review found no actionable vulnerabilities in the current implementation. This does not constitute a review of the host Nextcloud instance.

## Testing requirements

- Include automated tests for both frontend and backend functionality.
- Add or update tests whenever frontend or backend behavior changes, and run both test suites before considering the implementation complete.
- Run `npm audit` when checking frontend dependency security.

## Localization

- English is the source language; route every app-owned UI label, message, and metadata string through Nextcloud localization.
- Maintain the German catalog in `l10n/de.json`; generate the frontend catalog with `npm run build:translations`.
- Keep the German source-string coverage test passing.

## Frontend styling

- Follow the [Nextcloud CSS guidelines](https://docs.nextcloud.com/server/stable/developer_manual/html_css_design/css.html): use Nextcloud theme variables for UI colors, logical CSS properties for direction-sensitive spacing and alignment, and verify RTL layouts.
- Keep QR image backgrounds white for scanability; this is part of the generated QR output, not the surrounding app theme.

## Open decisions

- Whether users need size controls or styling options beyond the MVP's fixed 320 px output.

## Releases

- Whenever a new app version is created, install it on the local Nextcloud instance and test the installed version.
