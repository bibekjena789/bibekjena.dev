# Publish on GitHub

1. Extract the ZIP. Inside it, open the pattern-guided-residual-correction directory. That directory is the repository root.
2. Review LICENSE and NOTICE.md. Confirm ownership and commercial-reuse permissions for the proposed MIT software license, verify dataset terms, add accurate author/ORCID information to the paper and citation record if appropriate, and check the working-paper limitations. The paper is preserved exactly from the supplied package, including its legacy folder references; the README documents the new paths.
3. Create an empty repository named pattern-guided-residual-correction on https://github.com/new. Start private if you still need to review the release. Do not initialize with a README, license or .gitignore; those files are included.
4. Open a terminal in the extracted repository root (not its parent), then run the following. Replace YOUR_USERNAME with your actual GitHub username.

   ~~~bash
   git init
   git add .
   git status
   git commit -m "Add residual correction research proposal and benchmark"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/pattern-guided-residual-correction.git
   git push -u origin main
   ~~~

   Authenticate using your normal GitHub credential manager, SSH or official CLI. Do not put a personal access token into a remote URL or the repository.

5. Verify the rendered README, PDF, CSVs, notebooks, citation panel and Actions audit. Review every public field and repository visibility. Once ready, make it public and create an initial v0.1.0 release. Add the actual repository URL and date to CITATION.cff; add a real ORCID or DOI only after obtaining them.

Alternatively, use GitHub's web interface to upload the **contents of the extracted root folder**, including hidden files (not the single ZIP as repository source). Git is preferred to preserve directories and workflow.

The archive intentionally has no Git remote or credentials configured. No GitHub publish action was performed.
