import { ReactElement } from 'react'
import { isEmpowerBrand } from '@utils/brand'
import EmpowerHeader from './EmpowerHeader'
import Menu from './Menu'

export default function Header(): ReactElement {
  if (isEmpowerBrand) return <EmpowerHeader />

  return (
    <header>
      <Menu />
    </header>
  )
}
