import { SIZE_TABLE_ROWS } from '../../../constants'
import styles from './size-table.module.css'

export function SizeTable() {
  return (
    <table className={styles.table}>
      <caption className={styles.caption}>Size conversion</caption>
      <thead>
        <tr>
          <th scope="col">Foot length, cm</th>
          <th scope="col">EU</th>
          <th scope="col">US</th>
        </tr>
      </thead>
      <tbody>
        {SIZE_TABLE_ROWS.map(({ footLength, eu, us }) => (
          <tr key={eu}>
            <td>{footLength}</td>
            <td>{eu}</td>
            <td>{us}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
