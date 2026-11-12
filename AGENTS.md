<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep profile detail pages under the authenticated route group and read or update user-owned records with the signed-in browser client, so existing row-level access controls continue to apply.
- Keep reusable profile form validation in a shared library module so profile editors enforce the same constraints before saving.
- Keep profile completion as an authenticated route and reuse one tested completeness rule for auth redirects; save through the signed-in client keyed by `user_id` to preserve RLS and uniqueness.
