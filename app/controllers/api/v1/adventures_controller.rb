module Api
  module V1
    class AdventuresController < BaseController
      def index
        adventures = current_account.adventures.order(start_date: :desc)
        render json: AdventureBlueprint.render_as_hash(adventures)
      end

      def show
        render json: AdventureBlueprint.render_as_hash(adventure, view: :detail)
      end

      def create
        @adventure = current_account.adventures.new
        save_adventure(:created)
      end

      def update
        save_adventure(:ok)
      end

      def destroy
        adventure.destroy!
        head :no_content
      end

      private

      def adventure
        @adventure ||= current_account.adventures.find(params[:id])
      end

      def adventure_params
        params.require(:adventure).permit(:name, :start_date, :distance, :discipline, :route).to_h.symbolize_keys
      end

      def save_adventure(status)
        attributes = adventure_params
        upload = attributes.delete(:route)
        adventure.assign_attributes(attributes)
        adventure.assign_attributes(RouteImport.call(upload)) if upload
        adventure.route = upload if upload
        render_adventure(status)
      rescue RouteImport::InvalidFile => e
        render json: { errors: { route: [ e.message ] } }, status: :unprocessable_entity
      end

      def render_adventure(status)
        return render json: { errors: adventure.errors.to_hash }, status: :unprocessable_entity unless adventure.save

        render json: AdventureBlueprint.render_as_hash(adventure, view: :detail), status: status
      end
    end
  end
end
