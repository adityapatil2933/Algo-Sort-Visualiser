# Deploying to GitHub Pages

This project is a static site (plain HTML/CSS/JS — no build step), so deployment is just "publish the files." A ready-to-use workflow is already included at `.github/workflows/deploy.yml`.

## One-time setup

1. Push this repository to GitHub.
2. In the repo, go to **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Push to `main` (or run the workflow manually from the **Actions** tab).

That's it — the workflow will:
1. Run the test suite (`npm test`) — deployment is blocked if any algorithm test fails.
2. Upload the entire repository as a Pages artifact.
3. Deploy it, and print the live URL in the workflow run summary (also visible under **Settings → Pages**).

Your site will be live at:

```
https://<your-username>.github.io/<repo-name>/
```

## Manual / alternative deployment

Since there's no build step, any static host works — drag-and-drop the repo folder into Netlify or Vercel, or serve it from any web server. The only requirement is that it's served over **HTTP(S)**, not opened via `file://`, because the app uses native ES6 modules (see the main [README](../README.md#running-locally)).

## Updating after the initial deploy

Every push to `main` automatically re-runs the tests and redeploys. No manual steps needed after the one-time setup above.
