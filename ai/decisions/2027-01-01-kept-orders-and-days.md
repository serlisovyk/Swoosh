# What a sale counts, and when its day starts

Date: 2027-01-01 · Status: accepted

## Context

The sum on the page of a buyer, the numbers of the home page of the panel and `/today` of the bot
all add up orders. Each with its own rule, they would differ after every return.

## Decision

- All three count a kept order, `isKeptOrder`: not cancelled, and its money neither returned nor on
  its way back. An order that is not paid yet counts.
- A day starts at midnight UTC, as in the files of CSV and the dates of the site, and always has 24
  hours. It is counted in one place, the utils of the day in the shared code of the API.

Rejected:

- Only completed or paid orders: the last days would always look bad.
- The time zone of the shop: the bot, the files and the site would have to move to it too.
- The time zone of the browser: two people would see different numbers.

## Consequences

- A cancelled or returned order leaves the day it was placed on, so a past day may become smaller.
- The list of orders shows the time of the browser: an order placed just after midnight there may
  belong to the day before.
