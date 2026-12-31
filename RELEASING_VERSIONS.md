# Releasing Versions

This project uses two GitHub Actions workflows to automate the release process:

- **Prepare Release PR** updates `package.json`, opens a release pull request, and performs guard checks.
- **Release** tests the merged version from `main`, tags it, publishes it to [GitHub Packages](https://github.com/orgs/antero-software/packages), and creates a GitHub Release.

Follow the steps below to publish a new version.

## 1. Prepare the release pull request

1. Navigate to the repository on GitHub and open the **Actions** tab.
2. Select **Prepare Release PR** in the left sidebar and click **Run workflow**.
3. Provide the target version in [SemVer](https://semver.org/) format (for example `1.2.3`, or `2.0.0-rc.1` for a release candidate). Do **not** prefix it with `v`.
4. Trigger the workflow on the default branch.

The workflow will:

- ensure the input is valid SemVer without a leading `v`,
- verify the version is greater than the current `package.json` version,
- confirm that neither a tag nor a branch already exists for the new version,
- bump `package.json` (and `package-lock.json` when present),
- open a pull request from `release/v{version}` titled `chore(release): v{version}`.

Review the pull request, confirm the diff only contains the expected version bump, let the checks finish, and merge the PR into `main`.

## 2. Tag and publish the release

Once the release PR is merged and `main` is up to date:

1. In GitHub, return to **Actions** and choose the **Release** workflow.
2. Click **Run workflow** and supply the same SemVer version that was merged. This **must** match the `package.json` value on `main`.
3. Leave **prerelease** at `false`, unless a version without a prerelease suffix should still be treated as a prerelease. A version such as `2.0.0-rc.1` always is.
4. Run the workflow on the default branch.

The workflow performs the following steps automatically:

- validates the input and ensures the matching version is present in `package.json`,
- runs `npm ci` and `npm test`. A failure here stops the release before anything is tagged or published,
- creates the annotated Git tag `v{version}` and pushes it to `origin`,
- publishes the package to GitHub Packages, as `latest`, or as `next` for a prerelease,
- creates a GitHub Release with automatically generated release notes, marked as a prerelease when it is one.

After the workflow succeeds, confirm the new tag, package version and GitHub Release exist. If you no longer need the `release/v{version}` branch, delete it from GitHub.

## Release candidates

Release `2.0.0-rc.1`, `2.0.0-rc.2` and so on through the same two workflows, then `2.0.0`. A range such as `^2` never picks up a release candidate, so a project that tries one asks for it:

```sh
npm install --save-dev "@antero-software/linting-config@next"
```

Release candidates are merged to `main` like any other version.

## Updating dependencies

The plugins and parsers in `dependencies`, and the three opt-in plugins in `devDependencies`, are pinned to exact versions, because even a patch release of a plugin can change what is reported in every project. Update them one at a time:

1. Read the changelog, then install the new version with `npm install --save-exact <package>@<version>` (add `--save-dev` for an opt-in plugin, and change its version in `README.md` and `MIGRATION.md`).
2. When a rule we use has changed, add code that exercises the change to `test/fixtures` and regenerate the reference (see [`test/reference/README.md`](test/reference/README.md)). The tests only see what the fixtures cover, so also lint a real project before and after.
3. Run `npm test` and read every difference from the snapshot.
4. For a rule that was switched on or off, or has a new default, set the old value explicitly in `config/`. For a change inside a rule that no option undoes, stay on the older version. To take the change anyway, record it in `test/differences.js` and release it as a new major version if projects can get new errors from it.
5. Mention the update, and what it changes, in the release notes.

Held back for now:

| Package                 | Pinned | Reason                    |
| ----------------------- | ------ | ------------------------- |
| `eslint-plugin-cypress` | 6.4.4  | Version 7 needs ESLint 10 |

## The first published version

The first run creates the package. Afterwards, in the package's settings on GitHub:

- check that it is linked to this repository, and that its visibility is what we want,
- give each repository that installs it in GitHub Actions **Read** under **Manage Actions access**,
- check which version is tagged `latest` if the first one was a release candidate.

## Troubleshooting

- **Input rejected because the version already exists:** pick a higher version; Git tags and release branches must stay unique.
- **Sanity check fails because versions differ:** verify that the release PR was merged and no other commits changed `package.json`. Re-run the prepare workflow if necessary.
- **Tests fail:** nothing was released. Fix `main`, then run the workflow again with the same version.
- **Publishing fails after the tag was pushed:** use **Re-run failed jobs** on that run, not a new run. The job accepts a tag that already points at the tested commit.
- **Only the GitHub Release is missing:** the version is already published and cannot be published again. Create the release by hand from the existing tag.
- **Workflow errors:** inspect the workflow logs in GitHub Actions, fix any reported issues (for example, permission failures), and re-run the workflow.

Published versions cannot be replaced. To withdraw a bad one, release a higher version.

Reach out to the repository maintainers if you need additional permissions to trigger workflows or push tags.
