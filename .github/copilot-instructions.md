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
