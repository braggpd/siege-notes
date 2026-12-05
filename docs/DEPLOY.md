# Deploy Siege Notes

This puts the website on AWS, in **your personal AWS account**. Use the account you pay for yourself. Do not use a work account.

You do this once. After that, merging a change to `main` updates the site.

The site is a folder of files. AWS pieces:

- An **S3 bucket** holds the files. It stays private. Nobody opens the bucket on the public internet.
- A **CloudFront distribution** is the public web address. It reads the private bucket for you.
- An **IAM role** is a temporary pass GitHub Actions can use for a few minutes. You do not create an access key, and you do not paste a password into GitHub.

The pass only works for this repository (`braggpd/siege-notes`) and only for the `main` branch.

## Before you start

1. Merge the pull request that added `infra/cloudformation.yml`, so the file is on `main`.
2. Sign in to the AWS console in your personal account.
3. In the top-right region menu, choose **US East (N. Virginia)**, `us-east-1`.

The bucket is created in whatever region you have selected. The GitHub workflow looks in `us-east-1`. If the stack is created in another region, the upload will not find the bucket.

CloudFront itself is global. Creating the stack still has to happen in N. Virginia so the bucket matches the workflow.

S3 and CloudFront have a free tier that often covers a small personal site. AWS can still charge. Check the billing dashboard in this account after the stack exists.

You need permission in that account to create a CloudFormation stack, an S3 bucket, a CloudFront distribution, and an IAM role. If the console says you are not authorized, you are in the wrong account or the user is restricted.

## 1. Check for an existing GitHub provider

GitHub needs to be listed once in the account as a login provider. An account can only have one provider for the same GitHub address. If you already created one for another project, reuse it.

1. In the AWS search box, open **IAM**.
2. In the left menu, open **Identity providers**.
3. Look for `token.actions.githubusercontent.com`.

If it is **not** there, you will leave a box blank in the next step.

If it **is** there, click it and copy the **ARN**. It looks like:

```text
arn:aws:iam::123456789012:oidc-provider/token.actions.githubusercontent.com
```

Keep that ARN for the next step. Do not create a second provider.

## 2. Create the stack

1. In the AWS search box, open **CloudFormation**.
2. Confirm the region is still **US East (N. Virginia)**.
3. Choose **Create stack** → **With new resources (standard)**.
4. Choose **Template is ready**, then **Upload a template file**.
5. Upload `infra/cloudformation.yml` from this repo (download the file from GitHub on `main`, or choose it from a clone on your computer).
6. Choose **Next**.
7. Stack name: `siege-notes`.
8. **Existing GitHub OIDC provider ARN**:
   - Leave it empty if step 1 found no provider.
   - Paste the ARN if step 1 found one.
9. Choose **Next**. You can leave the rest of the options as they are. Choose **Next** again.
10. At the bottom, check the box that says CloudFormation might create IAM resources. The template creates a role, and it may create the GitHub provider.
11. Choose **Submit**.

Wait until the stack status is **CREATE_COMPLETE**. CloudFront often takes several minutes. Leave the tab open while it says `CREATE_IN_PROGRESS`.

If the stack fails with a message that the provider already exists, the account already had the GitHub provider and the box was left empty. CloudFormation rolls a failed create back. Open **Identity providers** in IAM, copy the ARN, and create the stack again with that ARN filled in.

## 3. Copy the four outputs

Open the stack → **Outputs**.

| Output | What it is | Where it goes |
| --- | --- | --- |
| `RoleArn` | The temporary pass | GitHub secret `AWS_ROLE_ARN` |
| `BucketName` | The private file bucket | GitHub secret `S3_BUCKET` |
| `DistributionId` | The CloudFront id | GitHub secret `CLOUDFRONT_DISTRIBUTION_ID` |
| `SiteUrl` | The public address | Bookmark it. It is not a secret. |

`RoleArn` looks like `arn:aws:iam::123456789012:role/siege-notes-github-main-deploy`.

`BucketName` looks like `siege-notes-123456789012-us-east-1`.

`DistributionId` looks like `E1ABCDEFGHIJK`.

`SiteUrl` looks like `https://d111111abcdef8.cloudfront.net`.

The role ARN is not a password. It only works together with a short-lived token GitHub creates for this repo's `main` branch. Store it as a secret anyway so it is not hard-coded in the site.

## 4. Add the three GitHub secrets

Use **repository** secrets, not environment secrets. The role is not set up for a GitHub Environment.

1. Open the GitHub repo `braggpd/siege-notes`.
2. **Settings** → **Secrets and variables** → **Actions**.
3. Choose **New repository secret** three times.

| Name | Value |
| --- | --- |
| `AWS_ROLE_ARN` | the `RoleArn` output |
| `S3_BUCKET` | the `BucketName` output |
| `CLOUDFRONT_DISTRIBUTION_ID` | the `DistributionId` output |

Type the names exactly. Paste the value with no quotes and no extra spaces.

## 5. Run the deploy

1. In the GitHub repo, open **Actions**.
2. Choose the **Deploy** workflow.
3. Choose **Run workflow**, select the branch **main**, and run it.

The workflow builds the site, then uploads it. The first run after a merge may already have happened, before the secrets existed. That run stays green and skips the upload. **Run workflow** starts a new one that can see the secrets.

You can also open an old run and choose **Re-run all jobs**. Secrets are read when the job runs, so a re-run works too.

## 6. Open the site

When the Deploy job is green and the log contains **Sync to S3** and **Invalidate CloudFront**, open `SiteUrl`.

Until that upload has happened, the address can show an error. The bucket starts empty, and it is private on purpose. Do not turn on public access for the bucket to "fix" that error. Wait for the workflow, then refresh.

Direct links such as `/factions` work because CloudFront serves `index.html` when a path has no file of its own. The React app then shows the right page.

## How to tell the upload was skipped

Open the job log and find the step **See if AWS is configured**.

If it says `AWS_ROLE_ARN is not set`, the secret is missing or the name does not match. The build can still be green. Fix the secret and run the workflow again.

## What you should not need

- No AWS access key in GitHub.
- No public S3 bucket.
- A custom domain is optional. Leave the domain boxes blank and `SiteUrl` stays the CloudFront address.
- No change to the game client.

## Updating the stack

When a later change edits `infra/cloudformation.yml`, update the stack that is already running. Do not create a second stack, and do not change the role name. The role stays `siege-notes-github-main-deploy`, so the `AWS_ROLE_ARN` secret stays valid.

1. Merge the pull request so the new template is on `main`. Download `infra/cloudformation.yml` from that branch, or use the copy in a local clone.
2. In CloudFormation, open the stack named `siege-notes`.
3. Choose **Update**.
4. Choose **Replace current template**, then **Upload a template file**, and choose the new `infra/cloudformation.yml`.
5. On the next page, leave the parameters as they are. If you pasted a GitHub provider ARN the first time, it should still be there.
6. Choose **Next** until you reach the review page. Check the box that says CloudFormation might update IAM resources.
7. Choose **Submit** and wait until the status is **UPDATE_COMPLETE**.
8. In GitHub, open **Actions** → **Deploy** → **Run workflow** on `main`.

## Custom domain

The family hub serves each project on its own name under `rootandbranches.net`. The name for this site is `siege-notes.rootandbranches.net`. There is no `www` name and no redirect. The hub landing page is the only site that also answers `www`.

Do this in the **personal** AWS account, in **US East (N. Virginia)**. The certificate CloudFront uses has to be in that region. Do not create a second stack. Update the stack named `siege-notes`.

Leave **Existing GitHub OIDC provider ARN** as it already is.

### If Route 53 for rootandbranches.net is in this same account

1. Open **Route 53** → **Hosted zones** → `rootandbranches.net`. Copy the **Hosted zone ID** (it starts with `Z`).
2. Update the stack (see **Updating the stack** above). On the parameters page type:

| Parameter | Value |
| --- | --- |
| Domain name | `siege-notes.rootandbranches.net` |
| Route 53 hosted zone ID | the ID you copied |
| Existing certificate ARN | leave blank |

3. Submit and wait for **UPDATE_COMPLETE**. The stack requests the certificate, adds the DNS proof record, and points the name at CloudFront. That often takes several minutes.
4. Open the **SiteUrl** output. It should be `https://siege-notes.rootandbranches.net`. You do not change the three GitHub secrets. The bucket and the distribution are the same.

### If DNS is not in this account

Do not paste a hosted zone ID from another account. This stack can only write DNS in its own account.

1. In this account, open **Certificate Manager** and switch the region to **US East (N. Virginia)**.
2. Request a public certificate for `siege-notes.rootandbranches.net`. Choose DNS validation.
3. Certificate Manager shows a CNAME name and value. Add that CNAME at the service that hosts DNS for `rootandbranches.net`. Wait until the certificate says **Issued**. Copy its ARN.
4. Update the stack. Type:

| Parameter | Value |
| --- | --- |
| Domain name | `siege-notes.rootandbranches.net` |
| Route 53 hosted zone ID | leave blank |
| Existing certificate ARN | the ARN you copied |

5. After **UPDATE_COMPLETE**, open **Outputs** and copy **CloudFrontDomainName** (it looks like `d111111abcdef8.cloudfront.net`).
6. At the DNS host, add a CNAME: name `siege-notes` (or `siege-notes.rootandbranches.net`, if the host wants the full name), value the CloudFront hostname. Do not turn the S3 bucket public.
7. When the CNAME has spread, open `https://siege-notes.rootandbranches.net`.

Leave all three domain boxes blank if you want to keep using only the CloudFront address.

## Troubleshooting: not authorized to assume the role

If the deploy log says `Could not assume role with OIDC: Not authorized to perform sts:AssumeRoleWithWebIdentity`, GitHub's token subject does not match the role.

This repository uses GitHub's immutable subject claims. A workflow on `main` presents this subject:

`repo:braggpd@13009202/siege-notes@1484127612:ref:refs/heads/main`

The numbers are the GitHub owner id and the repository id. They stay the same if the account or the repo is renamed. The older name-only subject (`repo:braggpd/siege-notes:ref:refs/heads/main`) does not match. Update the stack with the template from `main`, using the steps above, then run Deploy again. Leave the trust rule as an exact match for `main`. Do not replace it with a wildcard.

## If you delete the stack later

Deleting the CloudFormation stack removes the CloudFront distribution and the IAM role. The bucket is kept, because a bucket with files in it would make the delete fail. To remove the bucket too, empty it in the S3 console and delete it there.

The GitHub provider is shared with any other project in the account that uses GitHub Actions. Delete that provider only if nothing else uses it.
