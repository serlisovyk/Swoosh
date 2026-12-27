# Lower part of the home page (MY-898)

[Spec](../specs/2026-12-27-home-banners-design.md)

## Choices

- **Slider of cards:** the header with "View all" becomes `SliderHeader` of `shared/components`, the
  layout `shared/styles/card-slider.module.css`; the products and the articles take both.
- **Articles:** `LatestArticles` in `features/home`, built as `ProductCollection`: a `Suspense`
  around a read through `getArticles`.
- **Card:** `ArticleCard` gets `headingLevel` and `hasSummary`; its fragment gets `summary`.
- **Banners:** `SeasonBanner`, `CategoryBanners` and `ShopStory` in `features/home`; texts,
  addresses and pictures of the banners in `constants/`.
- **Pictures:** `apps/web/public/home/`; `AboutOffer` takes the hand from there.

## Order

Each step with its test first.

1. The shared header and layout of the slider.
2. The level and the summary of the card.
3. The latest articles.
4. The dark banner, the pair of banners, the text about the shop.
5. Spec of the collections and README.

## Check

`pnpm verify`. The pages at 360, 768 and 1920 and the browser tests are left to the lead.
