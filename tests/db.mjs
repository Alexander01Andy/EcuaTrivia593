import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'

export function testDatabase(beforeUpgrade) {
  const db = new DatabaseSync(':memory:')
  const migrate = file => db.exec(readFileSync(new URL('../marcador/drizzle/' + file, import.meta.url), 'utf8'))
  migrate('0000_regiones.sql')
  beforeUpgrade?.(db)
  migrate('0001_copa.sql')
  migrate('0002_ligas.sql')
  migrate('0003_duelos.sql')
  const DB = {
    prepare(sql) {
      const statement = db.prepare(sql)
      return {
        bind: (...params) => ({ execute: () => statement.all(...params) }),
        execute: () => statement.all()
      }
    },
    batch(statements) {
      db.exec('BEGIN')
      try {
        const results = statements.map(stmt => ({results: stmt.execute()}))
        db.exec('COMMIT')
        return results
      } catch (err) {
        db.exec('ROLLBACK')
        throw err
      }
    }
  }
  return { DB, db }
}
