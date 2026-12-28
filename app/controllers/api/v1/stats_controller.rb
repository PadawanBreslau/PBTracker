module Api
  module V1
    class StatsController < BaseController
      def index
        render json: AdventureStats.new(current_account, discipline: params[:discipline]).as_json
      end
    end
  end
end
