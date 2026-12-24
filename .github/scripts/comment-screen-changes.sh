#!/usr/bin/env bash
# Shows on a pull request how it changes the look of the app, in one comment that is edited on each
# push. Run from ci.yml, in a checkout of the pull request's merge commit with its parents.
#
# $1 is a folder with Roborazzi's comparison pictures. It has some only when screens didn't match
# their approved pictures. Needs GH_TOKEN, GH_REPO, PR and SHA (the pull request's last commit).
set -euo pipefail

comparisons=$1
pictures=kotlin/app/src/test/screenshots
marker="<!-- screen-changes -->"

shopt -s nullglob
unapproved=("$comparisons"/*_compare.png)
mapfile -t approved < <(git diff --name-only --no-renames HEAD^1 HEAD -- "$pictures")

if [ ${#unapproved[@]} -gt 0 ]; then
  # GitHub can't show pictures from a build, so they go on the pull request's pre-release, which
  # is deleted when it closes. The commit is in the name so that a browser never shows a cached older one.
  tag="pr-$PR"
  gh release view "$tag" > /dev/null 2>&1 ||
    gh release create "$tag" --prerelease --target "$SHA" --title "Test build of pull request #$PR" \
      --notes "Pictures of the screens that changed in #$PR. Deleted when the pull request closes."
  body="❌ **${#unapproved[@]} screen pictures don't match the approved ones** (${SHA::7}). Each shows the approved picture, the difference and the new look. If the change is deliberate, commit new pictures. Otherwise, fix the code."
  for file in "${unapproved[@]}"; do
    name=$(basename "$file" _compare.png)
    asset="$name-${SHA::7}.png"
    cp "$file" "$asset"
    gh release upload "$tag" "$asset" --clobber
    body+=$'\n\n'"**$name**"$'\n\n'"![$name](https://github.com/$GH_REPO/releases/download/$tag/$asset)"
  done
elif [ ${#approved[@]} -gt 0 ]; then
  before=$(git rev-parse HEAD^1)
  body="🖼️ **This changes ${#approved[@]} screen pictures** (${SHA::7}). Merging approves the new look."
  body+=$'\n\n'"| Screen | Before | After |"$'\n'"| --- | --- | --- |"
  for file in "${approved[@]}"; do
    cell() {
      if git cat-file -e "$1:$file" 2> /dev/null; then
        echo "<img src=\"https://raw.githubusercontent.com/$GH_REPO/$2/$file\" width=\"270\">"
      else
        echo "None"
      fi
    }
    body+=$'\n'"| $(basename "$file" .png) | $(cell HEAD^1 "$before") | $(cell HEAD "$SHA") |"
  done
else
  body="✅ No screen pictures change (${SHA::7})."
fi

id=$(gh api "repos/$GH_REPO/issues/$PR/comments?per_page=100" \
  --jq "[.[] | select(.body | startswith(\"$marker\"))][0].id // empty")
if [ -n "$id" ]; then
  gh api -X PATCH "repos/$GH_REPO/issues/comments/$id" -f body="$marker"$'\n'"$body"
elif [ ${#unapproved[@]} -gt 0 ] || [ ${#approved[@]} -gt 0 ]; then
  gh api "repos/$GH_REPO/issues/$PR/comments" -f body="$marker"$'\n'"$body"
fi
