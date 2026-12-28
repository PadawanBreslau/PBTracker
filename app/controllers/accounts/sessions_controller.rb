module Accounts
  class SessionsController < Devise::SessionsController
    def new
      render inertia: "auth/login", props: { alert: flash[:alert] }
    end
  end
end
