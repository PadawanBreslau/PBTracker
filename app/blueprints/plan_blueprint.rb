class PlanBlueprint < Blueprinter::Base
  identifier :id
  fields :name, :start_date, :finish_date, :distance, :discipline, :elevation_gain, :duration_seconds

  field(:route_name) { |plan| plan.route.filename.to_s if plan.route.attached? }

  view :detail do
    field :track_points
  end
end
