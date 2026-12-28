/*
 * Copyright Wazuh Inc.
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import React from 'react';
import { EuiCallOut, EuiSpacer } from '@elastic/eui';

export const UnsearchableFieldsCallOut: React.FC<{ fields: string[] }> = ({ fields }) => {
  if (!fields.length) {
    return null;
  }

  const title =
    fields.length === 1
      ? `${fields[0]} isn't indexed, so it never matches. Decode its value into another field.`
      : `${fields.join(
          ', '
        )} aren't indexed, so they never match. Decode their values into other fields.`;

  return (
    <>
      <EuiCallOut
        size="s"
        color="warning"
        iconType="alert"
        title={title}
        data-test-subj="rule_unsearchable_fields_warning"
      />
      <EuiSpacer size="m" />
    </>
  );
};
