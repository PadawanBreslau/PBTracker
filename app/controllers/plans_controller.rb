class PlansController < InertiaController
  def index
    render inertia: { plans: PlanBlueprint.render_as_hash(current_account.plans.order(created_at: :desc)) }
  end

  def show
    plan = current_account.plans.find(params[:id])
    render inertia: { plan: PlanBlueprint.render_as_hash(plan, view: :detail) }
  end
end
