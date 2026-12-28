class AdventureBlueprint < Blueprinter::Base
  identifier :id
  fields :name, :start_date, :distance, :discipline, :elevation_gain, :duration_seconds

  field(:route_name) { |adventure| adventure.route.filename.to_s if adventure.route.attached? }

  view :detail do
    field :track_points
    field(:photos) { |adventure| MediaBlueprint.render_as_hash(adventure.photos.attachments, adventure_id: adventure.id) }
    field(:movies) { |adventure| MediaBlueprint.render_as_hash(adventure.movies.attachments, adventure_id: adventure.id) }
  end
end
