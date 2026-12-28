module Api
  module V1
    class MediaController < BaseController
      PHOTO_TYPES = %w[image/jpeg image/png image/webp image/gif].freeze
      MOVIE_TYPES = %w[video/mp4 video/webm video/quicktime].freeze

      def create
        photos = Array(params.permit(photos: [])[:photos])
        movies = Array(params.permit(movies: [])[:movies])
        validate_uploads!(photos, PHOTO_TYPES, 15.megabytes)
        validate_uploads!(movies, MOVIE_TYPES, 100.megabytes)
        raise ArgumentError, "Select photos or movies to upload" if photos.empty? && movies.empty?

        adventure.photos.attach(photos) if photos.any?
        adventure.movies.attach(movies) if movies.any?
        render json: AdventureBlueprint.render_as_hash(adventure, view: :detail), status: :created
      rescue ArgumentError => e
        render json: { errors: { media: [ e.message ] } }, status: :unprocessable_entity
      end

      def show
        blob = attachment.blob
        raise ActiveRecord::RecordNotFound unless (PHOTO_TYPES + MOVIE_TYPES).include?(blob.content_type)

        send_data blob.download, type: blob.content_type, disposition: :inline
      end

      def destroy
        attachment.purge
        head :no_content
      end

      private

      def adventure
        @adventure ||= current_account.adventures.find(params[:adventure_id])
      end

      def attachment
        @attachment ||= adventure.photos.attachments.find_by(id: params[:attachment_id]) ||
                        adventure.movies.attachments.find(params[:attachment_id])
      end

      def validate_uploads!(uploads, allowed_types, max_bytes)
        uploads.each do |upload|
          raise ArgumentError, "Invalid media file" unless upload.is_a?(ActionDispatch::Http::UploadedFile)
          raise ArgumentError, "Media file is too large" unless upload.size.between?(1, max_bytes)
          type = Marcel::MimeType.for(upload.tempfile, name: upload.original_filename)
          raise ArgumentError, "Unsupported media type" unless allowed_types.include?(type)
        end
      end
    end
  end
end
