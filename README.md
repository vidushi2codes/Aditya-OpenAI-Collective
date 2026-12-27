# OpenAI Student Collective · Aditya University

This is the portable Vercel edition. It uses HTML, CSS, browser JavaScript, a Node.js function and optional Vercel Blob storage. The animated entrance, event cards, event pages, team photo and fonts are local. The site works without ChatGPT hosting or a database.

## Deploy from Windows

1. Extract the ZIP. Open the folder containing package.json, public, api and vercel.json in VS Code.
2. Check public/gallery and the permission to publish every student photo. A normal public production deployment makes these photos available online. Keep the source repository private and review deployment access before sharing.
3. Install Node.js 22 LTS and open a terminal in that folder.
4. Run the following commands. Sign in to Vercel when prompted, create a new project and accept the current folder as the root.

```sh
npm ci
npm run build
npx vercel
```

Check the preview URL, open all six albums, click a thumbnail, and test the event links. Deploy to production when ready.

```sh
npx vercel --prod
```

Alternatively, push this extracted directory to a private GitHub repository and import it from Vercel. Select Other as the framework, npm run build as the build command and public as the output directory. Deploy the entire project root, including api, not just public. Do not upload the ZIP as a single repository file.

## Gallery

The build scans public/gallery and writes public/albums.js. The existing gallery works without any environment variables. To add files manually, place them in the right folder and rebuild. Use simple unique file names with letters, numbers, hyphens and underscores, and a .webp, .jpg, .jpeg, .avif or .png extension.

| Folder under public/gallery | Event |
| --- | --- |
| first-commit | First Commit |
| prompt-to-placement | Prompt to Placement |
| studio-hour | Studio Hour |
| lowkey-co-op | Lowkey Co-op |
| hackathon-prototype | Build Your Hackathon Prototype with ChatGPT and Codex |
| meet-your-dot | Meet Your Dot and SkyDive |

For an offline preview after building, open public/index.html. A local file preview shows bundled photos only. Use npx vercel dev to run the API locally.

## Optional live uploads

1. In your Vercel project, open Storage and connect a new dedicated **public** Blob store. Verify BLOB_READ_WRITE_TOKEN is set for the intended environment.
2. Generate a random secret locally with the command below. Add its output to Vercel Project Settings → Environment Variables as GALLERY_ADMIN_KEY. Use a different key and store for preview deployments if enabling preview edits.
3. Redeploy. Under Gallery, choose Manage photos and enter your admin key. Select an album and choose Add photos. Click Lock gallery after editing. Never share the key with visitors or commit credentials to Git.

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

The admin key is held in page memory until locked or refreshed. Use HTTPS. Browser uploads are compressed to WebP with a maximum edge of 2400 px. Choose source photos under 32 MB and reduce the resolution if the compressed result exceeds 4 MB. New uploads are stored in Blob, separately from this snapshot. Changes on one hosting service do not sync to another.

Removing a bundled photo through the UI hides it with a marker in Blob. The original file remains accessible at its static URL. For permanent removal, remove the source file, redeploy, and review previous deployments and Git history. Removing a newly uploaded photo deletes its Blob. If storage is disconnected, bundled photos still display.

## Editing

- public/index.html contains the team and homepage.
- public/app.js contains the six events. Edit attendance, winner and project in each event record to supply actual counts, participant names and public HTTPS creation links. Only enter trusted content.
- public/style.css controls the palette, layout and typography.
- public/gallery.js and api/photos.js handle albums, the viewer and optional uploads.
- package-lock.json pins the dependencies. Install them with npm ci.

[Deployment documentation](https://vercel.com/docs/cli/deploy) · [Blob storage](https://vercel.com/docs/vercel-blob) · [Environment variables](https://vercel.com/docs/environment-variables)

## Globe
The local map texture is derived from Natural Earth public domain land polygons at 1:50m. Campus coordinates are from the Aditya University contact page. The globe runs using canvas with no API key. Edit public/globe.js and public/globe.css to change its appearance.

## Studio and phone
The homepage leads with a locally rendered animation. The video loops silently unless reduced motion is enabled. Explore globe switches views. The phone menu opens individual events, photo viewers and campus leads. Update the events array in public/app.js to publish verified attendance, winner and project fields. Gallery images are bundled at build time. The editable Three.js source used for the studio scene is included in src. The homepage uses the rendered MP4 for playback.

## Campus Gallery
The ready-to-deploy build includes Three.js. To modify the 3D gallery, edit src/rotunda.js, then run `npm install --no-save three@0.169.0 esbuild` and `npx esbuild src/rotunda.js --bundle --minify --outfile=public/rotunda.min.js`. The CSS gallery works without WebGL.

## Project showcase

The eight cards live in public/index.html. Their scrolling captures and enlarged previews are stored in public/scroll-*.jpg and public/project-*.jpg. The preview controls and hover behavior are in public/projects.js and public/projects.css.
