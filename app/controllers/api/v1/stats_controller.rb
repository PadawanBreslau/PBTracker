module Api
  module V1
    class StatsController < BaseController
      def index
        render json: AdventureStats.new(current_account).as_json
      end
    end
  end
end
