# Waymark / PBTracker

A private Rails and Inertia logbook for GPS adventures, personal bests, and planned routes.

## Setup

Use the Ruby and Node versions in `.ruby-version` and `.node-version`, then run `bin/setup --skip-server`. Start Rails and Vite together with `bin/dev`.

The existing local database configuration uses SQLite. To use PostgreSQL without changing `config/database.yml`, set `DATABASE_URL` to your PostgreSQL connection URL before running `bin/rails db:prepare` or starting Rails. The `pg` gem is included.

Public sign-up is disabled. Create an initial account interactively with `bin/rails console`:

```ruby
require "io/console"
Account.create!(name: "Your name", email: "you@example.com", password: IO.console.getpass("Password: "))
```

Visit `/login` to sign in. Accounts unlock automatically 15 minutes after three failed attempts.

## Routes and data

- `/` — personal bests and monthly activity chart.
- `/map` — private adventure map, uploads and media.
- `/plans` and `/plans/:id` — scheduled routes, wish list and route details.
- `/api/v1/adventures`, `/api/v1/plans`, `/api/v1/stats` — authenticated JSON endpoints. Plans can be completed at `POST /api/v1/plans/:id/complete`.

GPX and FIT uploads retain route coordinates, elevation and timestamps; distance, ascent and elapsed time are derived from the track. Route uploads are limited to 20 MB, photos to 15 MB and movies to 100 MB. File access uses authenticated, owner-scoped endpoints rather than public Active Storage URLs. The map starts over Warsaw when no route is selected.

Run `bin/rspec`, `bin/rubocop`, `npm run check`, `npm run lint` and `npm run format` to verify changes.
