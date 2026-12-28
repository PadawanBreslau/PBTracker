class RouteImport
  class InvalidFile < StandardError; end

  MAX_BYTES = 20.megabytes

  def self.call(upload)
    new(upload).call
  end

  def initialize(upload)
    @upload = upload
  end

  def call
    validate_upload!
    segments = read_segments.reject(&:empty?)
    raise InvalidFile, "The route contains no GPS points" if segments.empty?

    attributes_for(segments)
  rescue GpxDoctor::InvalidGpxError, FitDoctor::Error, ArgumentError, TypeError
    raise InvalidFile, "Could not read the GPX or FIT file"
  end

  private

  def validate_upload!
    raise InvalidFile, "Upload a GPX or FIT file" unless @upload.is_a?(ActionDispatch::Http::UploadedFile)
    raise InvalidFile, "Route files must be under 20 MB" unless @upload.size.between?(1, MAX_BYTES)
    raise InvalidFile, "Upload a GPX or FIT file" unless %w[.gpx .fit].include?(extension)
  end

  def extension
    File.extname(@upload.original_filename.to_s).downcase
  end

  def read_segments
    extension == ".gpx" ? gpx_segments : fit_segments
  end

  def gpx_segments
    result = GpxDoctor::Parser.parse(@upload.tempfile.path)
    result.routes.map(&:points) + result.tracks.flat_map { |track| track.segments.map(&:points) }
  end

  def fit_segments
    records = FitDoctor::Parser.parse(@upload.tempfile.path).records
    [ records.filter_map { |record| fit_point(record) } ]
  end

  def fit_point(record)
    return unless record.position_lat && record.position_long

    GpxDoctor::Models::Waypoint.new(lat: record.position_lat, lon: record.position_long,
                                    ele: record.enhanced_altitude || record.altitude, time: record.timestamp)
  end

  def attributes_for(segments)
    raise InvalidFile, "The route contains invalid coordinates" unless segments.flatten.all? { |point| valid_point?(point) }

    times = segments.flatten.filter_map(&:time)
    { track_points: segments.map { |points| points.map { |point| point_data(point) } },
      distance: distance(segments), elevation_gain: ascent(segments) }.tap do |attributes|
      attributes[:duration_seconds] = [ (times.max - times.min).to_i, 0 ].max if times.any?
      attributes[:start_date] = times.min.to_date if times.any?
    end
  end

  def valid_point?(point)
    point.lat.is_a?(Numeric) && point.lon.is_a?(Numeric) &&
      point.lat.finite? && point.lon.finite? && point.lat.between?(-90, 90) && point.lon.between?(-180, 180)
  end

  def point_data(point)
    { lat: point.lat, lon: point.lon, ele: point.ele, time: point.time&.utc&.iso8601 }
  end

  def distance(segments)
    (segments.sum { |points| points.each_cons(2).sum { |a, b| GpxDoctor::DistanceCalculator.distance(a, b) } } / 1000.0).round(3)
  end

  def ascent(segments)
    segments.sum do |points|
      points.each_cons(2).sum { |a, b| a.ele && b.ele ? [ b.ele - a.ele, 0 ].max : 0 }
    end.round(2)
  end
end
