class AdventureStats
  def initialize(account, discipline: nil)
    adventures = account.adventures
    adventures = adventures.where(discipline: discipline) if Adventure.disciplines.key?(discipline)
    @adventures = adventures.order(start_date: :desc).to_a
  end

  def as_json(*)
    { summary: summary, records: records, monthly: monthly, progression: progression }
  end

  private

  def summary
    { count: @adventures.length, distance: @adventures.sum(&:distance).to_f.round(1),
      elevation_gain: @adventures.sum(&:elevation_gain).to_f.round,
      duration_seconds: @adventures.sum { |adventure| adventure.duration_seconds.to_i } }
  end

  def records
    { longest: record(@adventures.max_by(&:distance)), climbing: record(@adventures.max_by(&:elevation_gain)),
      highest: highest }
  end

  def record(adventure)
    AdventureBlueprint.render_as_hash(adventure) if adventure
  end

  def highest
    elevations = @adventures.filter_map do |adventure|
      altitude = adventure.track_points.flatten.filter_map { |point| point["ele"] }.max
      [ adventure, altitude ] if altitude
    end
    adventure, altitude = elevations.max_by(&:last)
    { adventure: record(adventure), elevation: altitude } if adventure
  end

  def monthly
    (1..12).map do |month|
      entries = @adventures.select { |adventure| adventure.start_date.year == Date.current.year && adventure.start_date.month == month }
      { month: Date.new(Date.current.year, month, 1).strftime("%Y-%m"),
        distance: entries.sum(&:distance).to_f.round(1), elevation_gain: entries.sum(&:elevation_gain).to_f.round }
    end
  end

  def progression
    best_distance = 0.0
    best_climb = 0
    @adventures.reverse_each.map do |adventure|
      best_distance = [ best_distance, adventure.distance.to_f ].max
      best_climb = [ best_climb, adventure.elevation_gain.to_i ].max
      { date: adventure.start_date.iso8601, distance: best_distance.round(1), elevation_gain: best_climb }
    end
  end
end
