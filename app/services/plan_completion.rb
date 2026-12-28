class PlanCompletion
  def self.call(plan)
    plan.class.transaction do
      attributes = plan.attributes.slice("name", "discipline", "distance", "elevation_gain",
                                         "duration_seconds", "track_points")
      adventure = plan.account.adventures.create!(attributes.merge(start_date: plan.start_date || Date.current))
      copy_route(plan, adventure)
      plan.destroy!
      adventure
    end
  end

  def self.copy_route(plan, adventure)
    return unless plan.route.attached?

    blob = plan.route.blob
    adventure.route.attach(io: StringIO.new(blob.download), filename: blob.filename.to_s,
                           content_type: blob.content_type)
  end
end
