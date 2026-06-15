import { fireEvent, render, screen } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { EditableTitle, EditableTitleProps } from './EditableTitle';

const defaultProps = {
  value: 'Morning Routine',
  isEditing: false,
  draft: '',
  onChangeDraft: jest.fn(),
  onStartEditing: jest.fn(),
  onCommit: jest.fn(),
  showError: false,
  errorMessage: "Routine name can't be empty",
  accessibilityLabel: 'Routine name',
  editAccessibilityLabel: 'Edit routine name',
};

function renderTitle(overrides: Partial<EditableTitleProps> = {}) {
  return render(
    <PaperProvider>
      <EditableTitle {...defaultProps} {...overrides} />
    </PaperProvider>,
  );
}

describe('EditableTitle', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('shows the value with an edit control when not editing', async () => {
    await renderTitle();

    expect(screen.getByText('Morning Routine')).toBeOnTheScreen();
    expect(screen.getByLabelText('Edit routine name')).toBeOnTheScreen();
  });

  it('calls onStartEditing when the edit control is pressed', async () => {
    await renderTitle();

    fireEvent.press(screen.getByLabelText('Edit routine name'));

    expect(defaultProps.onStartEditing).toHaveBeenCalled();
  });

  it('shows an editable field with the draft value when editing', async () => {
    await renderTitle({ isEditing: true, draft: 'Evening Routine' });

    expect(screen.getByLabelText('Routine name')).toHaveDisplayValue('Evening Routine');
  });

  it('shows placeholder text in the empty field when editing', async () => {
    await renderTitle({ isEditing: true, draft: '', placeholder: 'e.g. Morning Routine' });

    expect(screen.getByPlaceholderText('e.g. Morning Routine')).toBeOnTheScreen();
  });

  it('calls onChangeDraft when the field text changes', async () => {
    await renderTitle({ isEditing: true, draft: '' });

    fireEvent.changeText(screen.getByLabelText('Routine name'), 'New name');

    expect(defaultProps.onChangeDraft).toHaveBeenCalledWith('New name');
  });

  it('calls onCommit when editing is submitted or the field loses focus', async () => {
    await renderTitle({ isEditing: true, draft: 'New name' });

    fireEvent(screen.getByLabelText('Routine name'), 'submitEditing');
    fireEvent(screen.getByLabelText('Routine name'), 'blur');

    expect(defaultProps.onCommit).toHaveBeenCalledTimes(2);
  });

  it('does not show the error message when showError is false', async () => {
    await renderTitle({ isEditing: true, showError: false });

    expect(screen.queryByText("Routine name can't be empty")).toBeNull();
  });
});
