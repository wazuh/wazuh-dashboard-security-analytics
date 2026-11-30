/*
 * Copyright Wazuh Inc.
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import React from 'react';
import { mount, ReactWrapper } from 'enzyme';
import { act } from '@testing-library/react';
import { DecoderEditorForm } from './DecoderEditorForm';
import { DecoderFormModel } from './DecoderEditorFormModel';
import { mapDecoderToForm, mapFormToDecoder } from './mappers';
import { CUSTOM_DECODERS_DOCUMENTATION_URL } from '../../../../utils/constants';

const document = {
  id: '3f2504e0-4f89-41d3-9a0c-0305e82c3301',
  name: 'decoder/syslog/0',
  enabled: true,
  metadata: { title: 'Syslog', author: 'Wazuh', description: 'Parses syslog events' },
  check: '$event.module == syslog',
  normalize: [
    { check: '$event.action == login', map: [{ 'source.ip': '$_ip' }] },
    { map_if: { when: '$x' } },
  ],
};

const render = (values: DecoderFormModel, onChange = jest.fn(), extra = {}) =>
  mount(<DecoderEditorForm values={values} onChange={onChange} {...extra} />);

const subj = (wrapper: ReactWrapper, name: string) =>
  wrapper.find(`[data-test-subj="${name}"]`).hostNodes();

describe('DecoderEditorForm', () => {
  it('labels shared fields the way the KVDB and filter editors label them', () => {
    // A field shared with a sibling form is never renamed here.
    const text = render(mapDecoderToForm(document)).text();
    ['Title', 'Author', 'Description', 'Documentation', 'References'].forEach((label) =>
      expect(text).toContain(label)
    );
  });

  it('marks optional fields the way the filter form does', () => {
    const wrapper = render(mapDecoderToForm(document));
    expect(wrapper.find('em').map((node) => node.text())).toContain('optional');
    expect(wrapper.text()).toContain('Documentation - optional');
  });

  it('orders its fields on the KVDB spine, then the decoder fields by intent', () => {
    // Identity, metadata, then the decoder fields as an event travels them.
    const all = render(mapDecoderToForm(document))
      .find('strong')
      .map((node) => node.text());

    const spine = [
      'ID',
      'Name',
      'Title',
      'Author',
      'Enabled',
      'Description',
      'Documentation',
      'References',
      'Supports',
      'Compatibility',
      'Parents',
      'Decoder check',
      'Parsers',
      'Normalize',
      'Definitions',
    ];

    const positions = spine.map((label) => all.indexOf(label));
    expect(positions.every((position) => position >= 0)).toBe(true);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });

  it('gives no input its own fullWidth — the form row carries it, as in the siblings', () => {
    const wrapper = render(mapDecoderToForm(document));
    const widths = wrapper
      .find('EuiCompressedFieldText')
      .filterWhere((input) => {
        const name = input.prop('data-test-subj') as string | undefined;
        // Row editors are the documented exception: their inputs sit inside flex
        // items, exactly as KVDBContentEditor's do.
        return !!name && !name.includes('[');
      })
      .map((input) => input.prop('fullWidth'));

    expect(widths.every((value) => !value)).toBe(true);
  });

  it('names the decoder-level check apart from the check of a normalize entry', () => {
    const text = render(mapDecoderToForm(document)).text();
    expect(text).toContain('Decoder check');
    expect(text).toContain('An event that fails it is rejected');
  });

  it('shows the parse| key prefix of a parser in the code font', () => {
    const wrapper = render(mapDecoderToForm({ ...document, 'parse|message': ['<~>'] }));
    const field = wrapper.find('EuiCompressedFieldText[data-test-subj="parsers[0].field"]');
    const prepend = field.prop('prepend') as React.ReactElement;
    expect(mount(prepend).text()).toBe('parse|');
    expect(prepend.props.style.fontFamily).toMatch(/mono/i);
  });

  it('shows id read-only on edit and not at all on create', () => {
    expect(subj(render(mapDecoderToForm(document)), 'id').prop('readOnly')).toBe(true);
    expect(subj(render(mapDecoderToForm({ ...document, id: undefined })), 'id')).toHaveLength(0);
  });

  it('names the keys it is preserving but cannot edit', () => {
    const wrapper = render(mapDecoderToForm({ ...document, map_if: 'x' }));
    expect(
      wrapper.find('[data-test-subj="preserved-keys-callout"]').first().prop('title')
    ).toContain('map_if');
  });

  it('does not show the preserved-keys notice when there is nothing to preserve', () => {
    expect(
      render(mapDecoderToForm(document)).find('[data-test-subj="preserved-keys-callout"]')
    ).toHaveLength(0);
  });

  it('surfaces errors that reached no field at all', () => {
    const wrapper = render(mapDecoderToForm(document), jest.fn(), {
      documentErrors: ["'map_if' is not a recognized field"],
    });
    expect(wrapper.text()).toContain("'map_if' is not a recognized field");
  });

  it('reports an edited field without disturbing the rest of the document', () => {
    const onChange = jest.fn();
    const wrapper = render(mapDecoderToForm(document), onChange);

    subj(wrapper, 'name').simulate('change', { target: { value: 'decoder/other/0' } });

    const next = onChange.mock.calls[0][0] as DecoderFormModel;
    expect(next.name).toBe('decoder/other/0');
    // The entry this editor cannot model survives an unrelated edit.
    expect(mapFormToDecoder(next).normalize).toEqual(document.normalize);
  });

  describe('error timing', () => {
    it('stays quiet on a form the user has not touched yet', () => {
      // Matches the filter and KVDB forms: validation has already run against the
      // loaded document, but nothing shows until a field is left or submit tried.
      const wrapper = render(mapDecoderToForm(document), jest.fn(), {
        fieldErrors: { 'metadata.title': "'metadata.title' is required" },
      });
      expect(wrapper.text()).not.toContain("'metadata.title' is required");
    });

    it('shows a field its error once that field is blurred', () => {
      const wrapper = render(mapDecoderToForm(document), jest.fn(), {
        fieldErrors: { 'metadata.title': "'metadata.title' is required" },
      });
      subj(wrapper, 'metadata.title').simulate('blur');
      expect(wrapper.text()).toContain("'metadata.title' is required");
    });

    it('shows every error once submission has been attempted', () => {
      const wrapper = render(mapDecoderToForm(document), jest.fn(), {
        fieldErrors: { 'metadata.title': "'metadata.title' is required" },
        submitAttempted: true,
      });
      expect(wrapper.text()).toContain("'metadata.title' is required");
    });
  });

  describe('info popovers', () => {
    // EuiPopover renders through a portal, which enzyme's `.text()` does not
    // traverse, so assert on the popover's own subtree.
    const popover = (wrapper: ReactWrapper, aria: string) =>
      wrapper
        .find('EuiPopover')
        .filterWhere((node) => {
          const button = node.prop('button') as React.ReactElement;
          return button?.props?.['aria-label'] === aria;
        })
        .first();

    const open = (wrapper: ReactWrapper, aria: string) => {
      wrapper.find(`button[aria-label="${aria}"]`).first().simulate('click');
      wrapper.update();
      return popover(wrapper, aria);
    };

    it('describes each check format on its own option, as the log test form does', () => {
      const wrapper = render(mapDecoderToForm(document));

      const options = wrapper.find('EuiCompressedSuperSelect').first().prop('options') as Array<{
        value: string;
        inputDisplay: string;
        dropdownDisplay: React.ReactElement;
      }>;

      expect(options.map((option) => option.value)).toEqual(['none', 'expression', 'list']);

      const descriptions: Record<string, string> = {
        none: 'Every event that reaches this point is accepted',
        expression: "A single condition over the event's fields",
        list: 'Several field/value conditions that must all pass, in order',
      };

      options.forEach((option) => {
        // Each dropdownDisplay is a fragment of two nodes, and enzyme's `text()`
        // only runs on a single node, so it is mounted wrapped.
        const dropdownDisplay = mount(<div>{option.dropdownDisplay}</div>);
        expect(dropdownDisplay.text()).toContain(option.inputDisplay);
        expect(dropdownDisplay.text()).toContain(descriptions[option.value]);
      });
    });

    it('puts what a normalize entry can contain behind its info button', () => {
      const wrapper = render(mapDecoderToForm(document));
      expect(wrapper.text()).not.toContain('needs at least one parser or mapping');

      const panel = open(wrapper, 'Normalize information');
      expect(panel.prop('isOpen')).toBe(true);
      expect(panel.find('InfoItem').map((item) => item.prop('term'))).toEqual([
        'check',
        'parse|<field>',
        'map',
      ]);
    });

    it('puts the parser syntax behind its info button, leaving one sentence inline', () => {
      const wrapper = render(mapDecoderToForm(document));
      expect(wrapper.text()).not.toContain('Captures the next part of the value into that field');
      expect(wrapper.text()).toContain('Each parser reads one field');

      const panel = open(wrapper, 'Parsers information');
      expect(panel.find('InfoItem').map((item) => item.prop('term'))).toEqual([
        'Literal text',
        '<field.name>',
        '<field/parser/parameter>',
        '<~>',
        '<?field>',
        '<a>?<b>',
        '(?…)',
        'Where a part ends',
      ]);
      expect(panel.find('DocsLink').first().prop('href')).toBe(CUSTOM_DECODERS_DOCUMENTATION_URL);
    });
  });

  describe('normalize', () => {
    const editor = (wrapper: ReactWrapper) =>
      wrapper.find('EuiCodeEditor[data-test-subj="normalize-yaml"]').first();

    it('shows the entries themselves, with no wrapper key to strip', () => {
      const yaml = editor(render(mapDecoderToForm(document))).prop('value') as string;
      expect(yaml.startsWith('- ')).toBe(true);
      expect(yaml).not.toContain('normalize:');
    });

    it('round-trips entries this editor cannot model', () => {
      const onChange = jest.fn();
      const wrapper = render(mapDecoderToForm(document), onChange);
      const yaml = editor(wrapper).prop('value') as string;

      expect(yaml).toContain('map_if');
      act(() => {
        (editor(wrapper).prop('onChange') as unknown as (value: string) => void)(yaml);
      });
      expect(mapFormToDecoder(onChange.mock.calls[0][0]).normalize).toEqual(document.normalize);
    });

    it('reports a syntax error and leaves the document alone', () => {
      const onChange = jest.fn();
      const wrapper = render(mapDecoderToForm(document), onChange);

      act(() => {
        (editor(wrapper).prop('onChange') as unknown as (value: string) => void)('- [unclosed');
      });
      wrapper.update();

      expect(subj(wrapper, 'normalize-yaml-error').length).toBeGreaterThan(0);
      expect(onChange).not.toHaveBeenCalled();
    });

    it('rejects YAML that is not a list of entries', () => {
      const onChange = jest.fn();
      const wrapper = render(mapDecoderToForm(document), onChange);

      act(() => {
        (editor(wrapper).prop('onChange') as unknown as (value: string) => void)('map: not-a-list');
      });
      wrapper.update();

      expect(wrapper.text()).toContain('Normalize must be a list');
      expect(onChange).not.toHaveBeenCalled();
    });

    it('empties normalize when the block is cleared', () => {
      const onChange = jest.fn();
      const wrapper = render(mapDecoderToForm(document), onChange);

      act(() => {
        (editor(wrapper).prop('onChange') as unknown as (value: string) => void)('   ');
      });
      expect(onChange.mock.calls[0][0].normalize).toEqual([]);
    });

    it('keeps the example in the label popover, not under the editor', () => {
      // No EuiCodeEditor here sets a placeholder, and every worked example in
      // this form lives behind the label's info button.
      const wrapper = render(mapDecoderToForm(document));
      expect(editor(wrapper).prop('placeholder')).toBeUndefined();
      expect(wrapper.text()).not.toContain("- event.code: '4624'");
    });

    it('surfaces schema errors from inside the array, which have no field of their own', () => {
      // normalize is one editor; without collecting these they render nowhere.
      const wrapper = render(mapDecoderToForm(document), jest.fn(), {
        fieldErrors: {
          'normalize[1].map': "'normalize[1].map' must NOT have fewer than 1 items",
        },
        submitAttempted: true,
      });
      expect(wrapper.text()).toContain("'normalize[1].map' must NOT have fewer than 1 items");
    });

    it('lists several schema errors together', () => {
      const wrapper = render(mapDecoderToForm(document), jest.fn(), {
        fieldErrors: {
          'normalize[0].map': 'first problem',
          'normalize[1]': 'second problem',
        },
        submitAttempted: true,
      });
      const text = wrapper.text();
      expect(text).toContain('Please address the highlighted errors.');
      expect(text).toContain('first problem');
      expect(text).toContain('second problem');
    });

    it('keeps the paths in those messages, since no field is named there', () => {
      const wrapper = render(mapDecoderToForm(document), jest.fn(), {
        fieldErrors: { 'normalize[2].map': "'normalize[2].map' is invalid" },
        submitAttempted: true,
      });
      expect(wrapper.text()).toContain('normalize[2].map');
    });

    it('shows a syntax error alone, since schema errors would be stale', () => {
      const wrapper = render(mapDecoderToForm(document), jest.fn(), {
        fieldErrors: { 'normalize[0].map': 'a schema complaint' },
        submitAttempted: true,
      });
      act(() => {
        (editor(wrapper).prop('onChange') as unknown as (value: string) => void)('- [unclosed');
      });
      wrapper.update();

      const text = wrapper.text();
      expect(text).not.toContain('a schema complaint');
      expect(subj(wrapper, 'normalize-yaml-error').length).toBeGreaterThan(0);
    });

    it('counts the entries, and says nothing when there are none', () => {
      expect(render(mapDecoderToForm(document)).text()).toContain('2 entries');
      expect(
        render(mapDecoderToForm({ ...document, normalize: [{ map: [{ a: 1 }] }] })).text()
      ).toContain('1 entry');
      // "0 entries" under an empty editor is noise.
      expect(render(mapDecoderToForm({ ...document, normalize: undefined })).text()).not.toContain(
        '0 entries'
      );
    });
  });
});
