# frozen_string_literal: true

class InertiaController < ApplicationController
  before_action :authenticate_account!

  inertia_share account: -> { AccountBlueprint.render_as_hash(current_account) }
end
