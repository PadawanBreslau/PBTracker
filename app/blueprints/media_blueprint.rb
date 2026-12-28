class MediaBlueprint < Blueprinter::Base
  identifier :id

  field(:filename) { |attachment| attachment.filename.to_s }
  field(:content_type) { |attachment| attachment.blob.content_type }
  field(:url) do |attachment, options|
    Rails.application.routes.url_helpers.api_v1_adventure_media_path(options.fetch(:adventure_id), attachment.id)
  end
end
