/*
 * Copyright Wazuh Inc.
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import React from 'react';
import { act } from '@testing-library/react';
import { mount, ReactWrapper } from 'enzyme';
import { EuiButtonGroup, EuiCodeEditor } from '@elastic/eui';
import { RuleEditorForm, VisualRuleEditorProps } from './RuleEditorForm';
import { YamlRuleEditorComponent } from './components/YamlRuleEditorComponent/YamlRuleEditorComponent';
import { ruleEditorStateDefaultValue } from './RuleEditorFormModel';
import { DataStore } from '../../../../store/DataStore';
import { mockContexts } from '../../../../../test/mocks/useContext.mock';
import { notificationsMock } from '../../../../../test/mocks/services';
import { setupCoreStart } from '../../../../../test/utils/helpers';
import { setBrowserServices } from '../../../../services/utils/constants';

const getFieldsForWildcard = jest.fn();

beforeAll(() => {
  setupCoreStart();
  setBrowserServices({ indexPatternsService: { getFieldsForWildcard } } as any);
});

beforeEach(() => {
  getFieldsForWildcard.mockResolvedValue([
    { name: '_source', searchable: false },
    { name: 'event.original', searchable: false },
    { name: 'event.category', searchable: true },
  ]);
});

// `integration` is derived from logsource.product, so a rule without it would fail
// validation on that field and never reach submit.
const EDITED_RULE = [
  'level: high',
  'status: experimental',
  'logsource:',
  '  product: wazuh-core',
  'detection:',
  '  condition: selection',
  'metadata:',
  '  title: Edited rule',
].join('\n');

// A form that already validates, so the submit button is enabled. The flush only
// applies here: with an invalid form the button stays disabled through the whole
// debounce window and there is nothing to submit early.
const VALID_INITIAL_VALUE = {
  ...ruleEditorStateDefaultValue,
  integration: 'wazuh-core',
  level: 'high',
  status: 'experimental',
  detection: 'condition: selection\n',
  metadata: { ...ruleEditorStateDefaultValue.metadata, title: 'Original rule' },
};

const buildProps = (submit: jest.Mock): VisualRuleEditorProps => ({
  initialValue: VALID_INITIAL_VALUE,
  notifications: notificationsMock.NotificationsStart,
  submit,
  cancel: jest.fn(),
  mode: 'edit',
  title: 'title',
});

describe('<RuleEditorForm /> submit flush integration', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    DataStore.init(mockContexts.services as any, notificationsMock.NotificationsStart);
    jest.spyOn(DataStore.integrations, 'listIntegrationOptions').mockResolvedValue([]);
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  const mountInYamlMode = async (submit: jest.Mock) => {
    let wrapper: ReactWrapper | undefined;

    await act(async () => {
      wrapper = mount(<RuleEditorForm {...buildProps(submit)} />);
    });
    wrapper!.update();

    act(() => {
      wrapper!.find(EuiButtonGroup).first().prop('onChange')('yaml', {} as any);
    });
    wrapper!.update();

    // Drive EuiCodeEditor through its onChange prop: `data-test-subj` lands on the
    // wrapper, and Ace's inner textarea is not reachable through enzyme in jsdom.
    // Scope to the YAML editor: the form renders other EuiCodeEditor instances and
    // `first()` would pick the wrong one.
    const editor = wrapper!.find(YamlRuleEditorComponent).find(EuiCodeEditor);
    expect(editor).toHaveLength(1);

    act(() => {
      (editor.prop('onChange') as (value: string) => void)(EDITED_RULE);
    });
    wrapper!.update();

    return wrapper!;
  };

  const clickSubmit = (wrapper: ReactWrapper) => {
    act(() => {
      wrapper.find('button[data-test-subj="submit_rule_form_button"]').first().simulate('click');
    });
  };

  it('submits the content in the editor without waiting for the debounce', async () => {
    // The 500 ms debounce is deliberately never advanced: only the flush can make
    // the edited content reach Formik in time. Without it the form submits
    // 'Original rule', the value from before the edit.
    const submit = jest.fn();
    const wrapper = await mountInYamlMode(submit);

    clickSubmit(wrapper);

    await act(async () => {
      jest.advanceTimersByTime(0);
    });
    wrapper.update();

    expect(submit).toHaveBeenCalledTimes(1);
    expect(submit.mock.calls[0][0].metadata.title).toBe('Edited rule');
  });

  it('applies the edited title, so no title error is shown', async () => {
    const submit = jest.fn();
    const wrapper = await mountInYamlMode(submit);

    await act(async () => {
      jest.runOnlyPendingTimers();
    });
    wrapper.update();

    expect(wrapper.text()).not.toContain('A title under metadata is required');
  });
});

describe('<RuleEditorForm /> on create', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    DataStore.init(mockContexts.services as any, notificationsMock.NotificationsStart);
    jest.spyOn(DataStore.integrations, 'listIntegrationOptions').mockResolvedValue([]);
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  const mountCreate = async () => {
    let wrapper: ReactWrapper | undefined;
    await act(async () => {
      wrapper = mount(
        <RuleEditorForm
          {...buildProps(jest.fn())}
          initialValue={ruleEditorStateDefaultValue}
          mode="create"
        />
      );
    });
    wrapper!.update();
    return wrapper!;
  };

  const switchToYaml = (wrapper: ReactWrapper) => {
    act(() => {
      wrapper.find(EuiButtonGroup).first().prop('onChange')('yaml', {} as any);
    });
    wrapper.update();
  };

  const pickIntegration = async (wrapper: ReactWrapper) => {
    await act(async () => {
      wrapper.find('IntegrationComboBox').first().prop('onChange')([
        { id: 'integration-1', value: 'wazuh-core', label: 'wazuh-core' },
      ]);
    });
    wrapper.update();
  };

  // The combo box reports a blur from a native focusout on its container.
  const blurIntegration = async (wrapper: ReactWrapper) => {
    await act(async () => {
      wrapper
        .find('IntegrationComboBox')
        .find('input')
        .first()
        .getDOMNode()
        .dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    });
    wrapper.update();
  };

  const integrationErrors = (wrapper: ReactWrapper) =>
    wrapper
      .find('IntegrationComboBox')
      .find('.euiFormErrorText')
      .hostNodes()
      .map((node) => node.text());

  it('shows no validation errors in YAML before anything is edited', async () => {
    const wrapper = await mountCreate();
    switchToYaml(wrapper);

    expect(wrapper.find(YamlRuleEditorComponent).prop('isInvalid')).toBe(false);
    expect(wrapper.text()).not.toContain('Please address the highlighted errors.');
  });

  it('does not count picking an integration as an edit', async () => {
    const wrapper = await mountCreate();
    switchToYaml(wrapper);
    await pickIntegration(wrapper);

    expect(wrapper.find(YamlRuleEditorComponent).prop('isInvalid')).toBe(false);
    expect(wrapper.text()).not.toContain('Please address the highlighted errors.');
  });

  it('shows validation errors in YAML once the rule has been edited', async () => {
    const wrapper = await mountCreate();
    switchToYaml(wrapper);

    act(() => {
      (
        wrapper.find(YamlRuleEditorComponent).find(EuiCodeEditor).prop('onChange') as (
          value: string
        ) => void
      )(EDITED_RULE.replace('Edited rule', "''"));
    });
    await act(async () => {
      jest.runOnlyPendingTimers();
    });
    wrapper.update();

    expect(wrapper.text()).toContain('Please address the highlighted errors.');
    expect(wrapper.text()).toContain('A title under metadata is required');
  });

  it('does not ask for an integration before anything is edited', async () => {
    const wrapper = await mountCreate();
    expect(integrationErrors(wrapper)).toEqual([]);
  });

  it('does not ask for an integration when another field is edited', async () => {
    const wrapper = await mountCreate();

    await act(async () => {
      wrapper
        .find('input[data-test-subj="rule_name_field"]')
        .simulate('change', { target: { value: 'My rule' } });
    });
    wrapper.update();

    expect(integrationErrors(wrapper)).toEqual([]);
    expect(
      wrapper.find('button[data-test-subj="submit_rule_form_button"]').first().prop('disabled')
    ).toBe(true);
  });

  it('does not ask for an integration when another field is touched and cleared', async () => {
    const wrapper = await mountCreate();
    const ruleName = () => wrapper.find('input[data-test-subj="rule_name_field"]');

    await act(async () => {
      ruleName().simulate('change', { target: { value: 'My rule' } });
    });
    wrapper.update();
    await act(async () => {
      ruleName().simulate('change', { target: { value: '' } });
      ruleName().simulate('blur');
    });
    wrapper.update();

    expect(integrationErrors(wrapper)).toEqual([]);
  });

  it('asks for an integration when its field is left empty, until one is picked', async () => {
    jest
      .spyOn(DataStore.integrations, 'listIntegrationOptions')
      .mockResolvedValue([{ id: 'integration-1', title: 'wazuh-core' }] as any);
    const wrapper = await mountCreate();
    await blurIntegration(wrapper);

    expect(integrationErrors(wrapper)).toEqual(['Select an integration']);

    await pickIntegration(wrapper);

    expect(integrationErrors(wrapper)).toEqual([]);
  });
});

describe('<RuleEditorForm /> unsearchable fields warning', () => {
  const WARNING = "isn't indexed";

  beforeEach(() => {
    DataStore.init(mockContexts.services as any, notificationsMock.NotificationsStart);
    jest.spyOn(DataStore.integrations, 'listIntegrationOptions').mockResolvedValue([]);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  const mountWithDetection = async (detection: string, submit = jest.fn()) => {
    let wrapper: ReactWrapper | undefined;
    await act(async () => {
      wrapper = mount(
        <RuleEditorForm
          {...buildProps(submit)}
          initialValue={{ ...VALID_INITIAL_VALUE, detection }}
        />
      );
    });
    wrapper!.update();
    return wrapper!;
  };

  const mountWithField = (field: string, submit?: jest.Mock) =>
    mountWithDetection(`condition: selection\nselection:\n  ${field}|contains: failed\n`, submit);

  it('looks the fields up in the events index', async () => {
    await mountWithField('event.original');
    expect(getFieldsForWildcard).toHaveBeenCalledWith({ pattern: 'wazuh-events-v5-*' });
  });

  it('warns only in the map that uses the field', async () => {
    const wrapper = await mountWithDetection(
      'condition: selection\nselection:\n  event.category: web\n  event.original|contains: failed\n'
    );
    const warningsIn = (map: string) =>
      wrapper.find(`div[data-test-subj="${map}"]`).find('UnsearchableFieldsCallOut').length;

    expect(warningsIn('Map-0')).toBe(0);
    expect(warningsIn('Map-1')).toBe(1);
  });

  it('names the field in both editors and still lets the rule be saved', async () => {
    const submit = jest.fn();
    const wrapper = await mountWithField('event.original', submit);
    const warning = () => wrapper.find('UnsearchableFieldsCallOut').text();

    expect(warning()).toContain(`event.original ${WARNING}`);

    act(() => {
      wrapper.find(EuiButtonGroup).first().prop('onChange')('yaml', {} as any);
    });
    wrapper.update();
    expect(warning()).toContain(`event.original ${WARNING}`);

    await act(async () => {
      wrapper.find('button[data-test-subj="submit_rule_form_button"]').first().simulate('click');
    });
    expect(submit).toHaveBeenCalledTimes(1);
  });

  it.each(['event.category', 'not.in.mapping', '_source'])(
    'does not warn about %s',
    async (field) => {
      const wrapper = await mountWithField(field);
      expect(wrapper.text()).not.toContain(WARNING);
    }
  );

  it('does not warn when the field lookup fails', async () => {
    getFieldsForWildcard.mockRejectedValue(new Error('Forbidden'));
    const wrapper = await mountWithField('event.original');
    expect(wrapper.text()).not.toContain(WARNING);
  });
});
