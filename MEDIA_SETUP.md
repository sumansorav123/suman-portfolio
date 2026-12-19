# Media storage setup

The media library uses signed Cloudinary uploads. Image files are stored in the
Cloudinary account; article records store validated metadata and references.

1. Create a Cloudinary account and find the **Cloud name**, **API key**, and
   **API secret** in the account dashboard.
2. Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and
   `CLOUDINARY_API_SECRET` in `.env.local` and in the deployment platform's
   server environment. The API secret is never returned to the browser.
3. Restart the development server and open `/admin/media`.
4. Upload JPG/JPEG, PNG, WebP, or AVIF images up to 8 MB. Use the article
   editor's media picker to set a cover image or insert an image into content.
5. Add descriptive alt text in the media library; the editor copies it when an
   asset is selected.

The application requests a short-lived signed upload configuration and verifies
the resulting Cloudinary signature and account URL before saving metadata.
Referenced assets cannot be deleted from the CMS. The application rejects
unknown remote image hosts; use the Cloudinary library or local site images.

Cloudinary billing, storage limits, transformation quotas, and availability are
controlled by the account plan. Review those limits before production use.
