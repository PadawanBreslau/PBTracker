class CreateAdventures < ActiveRecord::Migration[8.1]
  def change
    create_table :adventures do |t|
      t.references :account, null: false, foreign_key: true
      t.string :name, null: false
      t.date :start_date, null: false
      t.decimal :distance, precision: 12, scale: 3, default: 0, null: false
      t.integer :discipline, null: false
      t.decimal :elevation_gain, precision: 12, scale: 2, default: 0, null: false
      t.integer :duration_seconds
      t.json :track_points, default: []

      t.timestamps
    end
  end
end
