require "rails_helper"

RSpec.describe RouteImport do
  let(:upload) do
    ActionDispatch::Http::UploadedFile.new(
      tempfile: File.open(Rails.root.join("spec/fixtures/files/sample_route.gpx")),
      filename: "sample_route.gpx", type: "application/gpx+xml"
    )
  end

  it "imports all GPX points with timestamps, elevation, distance and ascent" do
    data = described_class.call(upload)

    expect(data[:track_points].first.size).to eq(3)
    expect(data[:track_points].first.first).to include(lat: 52.2297, ele: 100.0, time: "2026-06-01T08:00:00Z")
    expect(data).to include(start_date: Date.new(2026, 6, 1), elevation_gain: 30, duration_seconds: 600)
    expect(data[:distance]).to be > 0
  end

  it "rejects unsafe XML and unsupported file extensions" do
    Tempfile.create([ "malicious", ".gpx" ]) do |file|
      file.write('<!DOCTYPE gpx [<!ENTITY x SYSTEM "file:///etc/passwd">]>')
      file.rewind
      allow(upload).to receive(:tempfile).and_return(file)
      expect { described_class.call(upload) }.to raise_error(RouteImport::InvalidFile)
    end
    allow(upload).to receive(:original_filename).and_return("unknown.txt")
    expect { described_class.call(upload) }.to raise_error(RouteImport::InvalidFile)
  end

  it "imports FIT records with converted coordinates and timestamps" do
    record = Struct.new(:position_lat, :position_long, :altitude, :enhanced_altitude, :timestamp)
    points = [ record.new(52.22, 21.01, 120, nil, Time.utc(2026, 6, 1, 8)),
               record.new(52.23, 21.02, 110, 140, Time.utc(2026, 6, 1, 9)) ]
    allow(upload).to receive(:original_filename).and_return("ride.fit")
    allow(FitDoctor::Parser).to receive(:parse).and_return(double(records: points))

    data = described_class.call(upload)
    expect(data[:track_points].first.last).to include(lon: 21.02, ele: 140, time: "2026-06-01T09:00:00Z")
    expect(data).to include(elevation_gain: 20, duration_seconds: 3600)
  end
end
