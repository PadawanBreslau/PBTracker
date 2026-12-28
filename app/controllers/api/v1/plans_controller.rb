module Api
  module V1
    class PlansController < BaseController
      def index
        render json: PlanBlueprint.render_as_hash(current_account.plans.order(created_at: :desc))
      end

      def show
        render json: PlanBlueprint.render_as_hash(plan, view: :detail)
      end

      def create
        @plan = current_account.plans.new
        save_plan(:created)
      end

      def update
        save_plan(:ok)
      end

      def destroy
        plan.destroy!
        head :no_content
      end

      def complete
        adventure = PlanCompletion.call(plan)
        render json: AdventureBlueprint.render_as_hash(adventure, view: :detail), status: :created
      end

      private

      def plan
        @plan ||= current_account.plans.find(params[:id])
      end

      def plan_params
        params.require(:plan).permit(:name, :start_date, :finish_date, :distance, :discipline, :route).to_h.symbolize_keys
      end

      def save_plan(status)
        attributes = plan_params
        upload = attributes.delete(:route)
        plan.assign_attributes(attributes)
        plan.assign_attributes(RouteImport.call(upload).except(:start_date)) if upload
        plan.route = upload if upload
        render_plan(status)
      rescue RouteImport::InvalidFile => e
        render json: { errors: { route: [ e.message ] } }, status: :unprocessable_entity
      end

      def render_plan(status)
        return render json: { errors: plan.errors.to_hash }, status: :unprocessable_entity unless plan.save

        render json: PlanBlueprint.render_as_hash(plan, view: :detail), status: status
      end
    end
  end
end
