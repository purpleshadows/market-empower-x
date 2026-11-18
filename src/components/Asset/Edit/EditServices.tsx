import { ReactElement, useState } from 'react'
import EditService from './EditService'
import AddService from './AddService'
import ServiceCard from '../AssetContent/ServiceCard'
import AddServiceCard from './AddServiceCard'
import styles from './index.module.css'
import { AssetExtended } from 'src/@types/AssetExtended'
import { useI18n } from '@context/I18n'

export default function EditServices({
  asset
}: {
  asset: AssetExtended
}): ReactElement {
  const { t } = useI18n()
  const [selectedService, setSelectedService] = useState<number | undefined>() // -1 is the new service, undefined is none

  return (
    <div>
      <div className={styles.servicesGrid}>
        {asset.credentialSubject?.services.map((service, index) => (
          <ServiceCard
            key={service.id}
            service={service}
            accessDetails={asset.accessDetails[index]}
            onClick={() => setSelectedService(index)}
          />
        ))}
        <AddServiceCard onClick={() => setSelectedService(-1)} />
      </div>

      {selectedService !== undefined && (
        <>
          <hr />

          <div className={styles.servicesHeader}>
            <h3>
              {selectedService === -1
                ? t('Add a new service')
                : t('Edit service {name}', {
                    name: asset.credentialSubject?.services[selectedService]
                      .name
                  })}
            </h3>
          </div>

          {selectedService === -1 ? (
            <AddService asset={asset} />
          ) : (
            <EditService
              asset={asset}
              service={asset.credentialSubject?.services[selectedService]}
              accessDetails={asset.accessDetails[selectedService]}
            />
          )}
        </>
      )}
    </div>
  )
}
