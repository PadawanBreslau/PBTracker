# PBTracker

## Tech stack in use
Database is Postgress, testing done with Rspec. Authentication with Devise

## Project and code guidelines
* Add new rspec for new features, don't modify old test cases
* Don't change config/database.yml, CHANGELOG.md or config/application.rb unless specifically told
* Keeps ruby methods small - try not exceeding 5-6 LoC

## Workflow
* Never push to any branch at any cirumstance, create Pull Requests for manual merging
* If we're working with base branch X, create a PR from new branch to X

## Implementation details

1. Adding ability to log in using Devise gem. The model name should be Account
2. Use following gems: blueprinter for serialization, gpx_doctor and fit_doctor for parsing the files, chart.js for visualisation
3. All data should be visible only after authentication 
4. Use MapLibre for maps with Warsaw as default center
5. Follow design - 
* /design/waymark_design_system.md - describes color scheme
* /sign_in/code.html - login window
* /planned_routes/code.rb - Planned routes
* /personal_best_progress/code.rb      - Personal Best site
* /planned_details/map/code.rb - Planned route detauls
* /adventure_map_stats_overlay/code.rb - Map of all adventures
* /add_media_model/code.rb - modal when adding media to adventure
* /file_upload_activity.rb - modal addign route to adventure or plan
