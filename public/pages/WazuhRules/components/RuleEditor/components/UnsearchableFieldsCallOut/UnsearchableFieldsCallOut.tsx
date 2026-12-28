/*
 * Copyright Wazuh Inc.
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import React from 'react';
import { EuiCallOut, EuiCode, EuiSpacer } from '@elastic/eui';
import { intersection } from 'lodash';
import { getDetectionFields } from '../../../../utils/detection';

export interface UnsearchableFieldsCallOutProps {
  detection: string;
  unsearchableFields: string[];
}

export const UnsearchableFieldsCallOut: React.FC<UnsearchableFieldsCallOutProps> = ({
  detection,
  unsearchableFields,
}) => {
  const usedFields = intersection(getDetectionFields(detection), unsearchableFields);

  if (!usedFields.length) {
    return null;
  }

  return (
    <>
      <EuiCallOut
        size="s"
        color="warning"
        iconType="alert"
        title="This rule uses fields that can't be searched"
        data-test-subj="rule_unsearchable_fields_warning"
      >
        <p>
          Conditions on these fields never match:{' '}
          {usedFields.map((field, index) => (
            <React.Fragment key={field}>
              {index > 0 && ', '}
              <EuiCode>{field}</EuiCode>
            </React.Fragment>
          ))}
        </p>
        <p>Decode the value into another field and use that field in the rule.</p>
      </EuiCallOut>
      <EuiSpacer />
    </>
  );
};
