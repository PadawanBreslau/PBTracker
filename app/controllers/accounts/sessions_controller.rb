module Accounts
  class SessionsController < Devise::SessionsController
    def new
      render inertia: "auth/login", props: { alert: flash[:alert], csrf_token: form_authenticity_token }
    end
  end
end
