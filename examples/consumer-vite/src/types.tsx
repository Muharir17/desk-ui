import { createRef } from 'react';
import { Field, type FieldControlProps } from 'deskui/Field';
import { Grid, type GridHandle, type GridRequest, type GridResponse, type GridRow, type GridServerProps } from 'deskui/Grid';
import { Tree, type TreeMove, type TreeNode } from 'deskui/Tree';
import { Pane, Splitter } from 'deskui/Layout';
import { Window } from 'deskui/Window';
import {
  Avatar, Calendar, Checkbox, CheckboxGroup, ColorPicker, Combo, DatePicker,
  FileUpload, Form, Input, MultiCombo, NumberInput, RadioGroup, Slider,
  Switch, TextArea, TimePicker, ToggleGroup,
  type DeskUILocale,
} from 'deskui';

const input = createRef<HTMLInputElement>();
const textarea = createRef<HTMLTextAreaElement>();
const div = createRef<HTMLDivElement>();
const form = createRef<HTMLFormElement>();
const label = createRef<HTMLLabelElement>();
const locale: DeskUILocale = 'en';
void locale;
// @ts-expect-error hanya id dan en yang diterima
const invalidLocale: DeskUILocale = 'fr';
void invalidLocale;

export const refContract = (
  <Form ref={form} noValidate>
    <Field label="Name" validate={(values) => values.get('name') ? undefined : 'Enter a name.'}>
      {(control: FieldControlProps) => <Input {...control} ref={input} name="name" />}
    </Field>
    <TextArea ref={textarea} />
    <NumberInput ref={input} />
    <Checkbox ref={input} />
    <Switch ref={input} />
    <Combo ref={input} options={[]} />
    <DatePicker ref={input} />
    <TimePicker ref={input} />
    <ColorPicker ref={input} />
    <MultiCombo ref={input} options={[]} />
    <FileUpload ref={input} />
    <Calendar ref={div} />
    <RadioGroup ref={div} options={[]} />
    <CheckboxGroup ref={div} options={[]} />
    <ToggleGroup ref={div} options={[]} />
    <Slider ref={div} />
    <Avatar ref={label} defaultSrc={null} />
  </Form>
);

// @ts-expect-error properti tidak dikenal harus ditolak
export const badInput = <Input definitelyNotAProp />;

interface BookingRow extends GridRow {
  id: number;
  guest: string;
}

const serverProps: GridServerProps<BookingRow> = {
  columns: [{
    id: 'guest', header: 'Guest', editable: true,
    validate: (value, row) => typeof value === 'string' && value.trim() ? undefined : `Enter a name for booking ${row.id}.`,
  }],
  loadMode: 'infinite',
  onRequest: ({ page }: GridRequest, signal): GridResponse<BookingRow> => ({
    rows: signal.aborted ? [] : [{ id: page + 1, guest: 'Guest' }],
    total: 1,
  }),
};

const grid = createRef<GridHandle>();
export const serverGrid = <Grid {...serverProps} ref={grid} stateKey="server-grid" />;
export const localGrid = <Grid<BookingRow> columns={serverProps.columns} data={[]} ref={grid} />;

export const folderTree = (
  <Tree<TreeNode<number>>
    data={[{ id: 1, text: 'Folder', hasChildren: true }]}
    loadChildren={(folder, signal) => signal.aborted ? [] : [{ id: folder.id + 1, text: 'Child' }]}
    onMove={(_nodes, move: TreeMove<number>) => move.parentId?.toFixed()}
  />
);

export const savedLayout = (
  <Splitter stateKey="splitter">
    <Pane key="navigation" size={180}>Navigation</Pane>
    <Pane key="workspace"><Window title="Editor" stateKey="editor" /></Pane>
  </Splitter>
);
