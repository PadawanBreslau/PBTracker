import { actionCable } from "@inertiajs/core/actionCable"
import { createInertiaApp } from "@inertiajs/react"
import { createConsumer } from "@rails/actioncable"

void createInertiaApp({
  strictMode: true,
  pages: "../pages",
  serverHead: true,
  live: actionCable({ consumer: () => createConsumer() }),
  title: (title) => title || "Pbtracker",
  defaults: {
    form: {
      forceIndicesArrayFormatInFormData: false,
      withAllErrors: true,
    },
    visitOptions: () => ({
      queryStringArrayFormat: "brackets",
    }),
  },
})
