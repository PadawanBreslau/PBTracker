# frozen_string_literal: true

class HomeController < InertiaController
  def index
    render inertia: { stats: AdventureStats.new(current_account).as_json }
  end

  def map
    adventures = current_account.adventures.order(start_date: :desc)
    render inertia: { adventures: AdventureBlueprint.render_as_hash(adventures, view: :detail),
                      stats: AdventureStats.new(current_account).as_json }
  end
end
