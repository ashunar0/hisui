import { Accordion } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Group } from "@/components/ui/group";
import { IconButton } from "@/components/ui/icon-button";
import { Checkbox } from "@/components/ui/checkbox";
import { Clipboard } from "@/components/ui/clipboard";
import { Collapsible } from "@/components/ui/collapsible";
import { Dialog } from "@/components/ui/dialog";
import { Drawer } from "@/components/ui/drawer";
import { Field } from "@/components/ui/field";
import { Fieldset } from "@/components/ui/fieldset";
import { HoverCard } from "@/components/ui/hover-card";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { PasswordInput } from "@/components/ui/password-input";
import { PinInput } from "@/components/ui/pin-input";
import { RadioGroup } from "@/components/ui/radio-group";
import { RatingGroup } from "@/components/ui/rating-group";
import { SegmentGroup } from "@/components/ui/segment-group";
import { Sidebar } from "@/components/ui/sidebar";
import { Spinner } from "@/components/ui/spinner";
import { Steps } from "@/components/ui/steps";
import { Popover } from "@/components/ui/popover";
import { QrCode } from "@/components/ui/qr-code";
import { Switch } from "@/components/ui/switch";
import { Table } from "@/components/ui/table";
import { Tabs } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip } from "@/components/ui/tooltip";
import { Toggle } from "@/components/ui/toggle";
import { ToggleGroup } from "@/components/ui/toggle-group";
import { Progress } from "@/components/ui/progress";
import { NumberInput } from "@/components/ui/number-input";
import { Slider } from "@/components/ui/slider";
import { Editable } from "@/components/ui/editable";
import { FileUpload } from "@/components/ui/file-upload";
import { Carousel } from "@/components/ui/carousel";
// 真偽の props を、未指定 / false / true で並べる。部品を CSS に移したら、ここに足す
const VALUES = [undefined, false, true];
export function Cases() {
  return (
    <div>
      {VALUES.map((b, i) => (
        <section key={i} data-value={String(b)}>
          <Button loading={b} disabled={b}>
            a
          </Button>
          <Button asChild loading={b}>
            <a href="#">a</a>
          </Button>
          <IconButton aria-label="x" loading={b}>
            i
          </IconButton>
          <Input invalid={b} readOnly={b} disabled={b} required={b} />
          <Input invalid={b} aria-invalid="grammar" />
          <Input numeric={b} icon={b && "i"} />
          <Group attached={b}>
            <Spinner />
          </Group>
          <Table.Root>
            <Table.Header>
              <Table.Row>
                <Table.Head numeric={b} fit={b} />
                <Table.SortableHead numeric={b} fit={b} />
              </Table.Row>
            </Table.Header>
            <Table.Body>
              <Table.Row selected={b} empty={b}>
                <Table.RowHeader numeric={b} fit={b} />
                <Table.Cell numeric={b} fit={b} />
              </Table.Row>
            </Table.Body>
          </Table.Root>
          <Field.Root invalid={b}>
            <Field.Label optional={b}>l</Field.Label>
            <Field.Input numeric={b} />
            <Field.HelperText>h</Field.HelperText>
            <Field.ErrorText>e</Field.ErrorText>
          </Field.Root>
          <Fieldset.Root invalid={b}>
            <Fieldset.Legend required={b} optional={b}>
              l
            </Fieldset.Legend>
          </Fieldset.Root>
          <Textarea invalid={b} readOnly={b} />
          <Checkbox.Root>
            <Checkbox.Control invalid={b} disabled={b} />
          </Checkbox.Root>
          <Switch.Root>
            <Switch.Control invalid={b} disabled={b} required={b} />
          </Switch.Root>
          <PasswordInput.Root invalid={b} disabled={b} defaultVisible={b}>
            <PasswordInput.Control>
              <PasswordInput.Input readOnly={b} />
              <PasswordInput.VisibilityTrigger />
            </PasswordInput.Control>
          </PasswordInput.Root>
          <Field.Root invalid={b} disabled={b} readOnly={b} required={b}>
            <Field.Label>
              l<Field.RequiredIndicator />
            </Field.Label>
            <Field.Input />
            <Field.Textarea />
            <Field.Select>
              <option>1</option>
            </Field.Select>
            <PasswordInput.Root>
              <PasswordInput.Input />
            </PasswordInput.Root>
            <Checkbox.Control />
            <Switch.Control />
            <Field.ErrorText>e</Field.ErrorText>
          </Field.Root>
          <Fieldset.Root invalid={b} disabled={b}>
            <Fieldset.ErrorText>e</Fieldset.ErrorText>
            <Field.Root>
              <Field.Input />
            </Field.Root>
          </Fieldset.Root>
          <RadioGroup.Root invalid={b} disabled={b} required={b}>
            <RadioGroup.Item value="a">
              <RadioGroup.ItemControl />
            </RadioGroup.Item>
          </RadioGroup.Root>
          <SegmentGroup.Root invalid={b} disabled={b} required={b}>
            <SegmentGroup.Item value="a">a</SegmentGroup.Item>
          </SegmentGroup.Root>
          <RatingGroup.Root
            name="r"
            invalid={b}
            disabled={b}
            readOnly={b}
            required={b}
          >
            <RatingGroup.Control />
          </RatingGroup.Root>
          <Accordion.Root disabled={b} multiple={b}>
            <Accordion.Item value="a" disabled={b}>
              <Accordion.ItemTrigger>t</Accordion.ItemTrigger>
              <Accordion.ItemContent>c</Accordion.ItemContent>
            </Accordion.Item>
          </Accordion.Root>
          <Collapsible.Root disabled={b} defaultOpen={b}>
            <Collapsible.Trigger>t</Collapsible.Trigger>
            <Collapsible.Content>c</Collapsible.Content>
          </Collapsible.Root>
          <Pagination.Root
            count={50}
            pageSize={10}
            defaultPage={b ? 5 : 1}
            getPageUrl={b ? ({ page }) => `?page=${page}` : undefined}
          >
            <Pagination.PrevTrigger>p</Pagination.PrevTrigger>
            <Pagination.NextTrigger>n</Pagination.NextTrigger>
          </Pagination.Root>
          <Progress.Root value={b ? null : 30} />
          <Dialog.Root modal={b}>
            <Dialog.Trigger>t</Dialog.Trigger>
            <Dialog.Content>
              <Dialog.CloseTrigger>c</Dialog.CloseTrigger>
            </Dialog.Content>
          </Dialog.Root>
          <Drawer.Root modal={b}>
            <Drawer.Trigger>t</Drawer.Trigger>
            <Drawer.Content>
              <Drawer.CloseTrigger>c</Drawer.CloseTrigger>
            </Drawer.Content>
          </Drawer.Root>
          <Popover.Root>
            <Popover.Trigger>t</Popover.Trigger>
            <Popover.Content>
              <Popover.CloseTrigger>c</Popover.CloseTrigger>
            </Popover.Content>
          </Popover.Root>
          <Tooltip.Root disabled={b}>
            <Tooltip.Trigger>t</Tooltip.Trigger>
            <Tooltip.Content>c</Tooltip.Content>
          </Tooltip.Root>
          <HoverCard.Root disabled={b}>
            <HoverCard.Trigger>t</HoverCard.Trigger>
            <HoverCard.Content>c</HoverCard.Content>
          </HoverCard.Root>
          <Tabs.Root defaultValue={b ? "b" : "a"}>
            <Tabs.List>
              <Tabs.Trigger value="a">a</Tabs.Trigger>
              <Tabs.Trigger value="b" disabled={b}>
                b
              </Tabs.Trigger>
            </Tabs.List>
            <Tabs.Content value="a">a</Tabs.Content>
            <Tabs.Content value="b">b</Tabs.Content>
          </Tabs.Root>
          <NumberInput.Root defaultValue="1" disabled={b} invalid={b} readOnly={b} required={b}>
            <NumberInput.Input />
            <NumberInput.Stepper />
          </NumberInput.Root>
          <Slider.Root defaultValue={[1]} disabled={b} invalid={b} readOnly={b}>
            <Slider.Thumb index={0} />
          </Slider.Root>
          <Editable.Root defaultValue="a" edit={b} disabled={b} invalid={b} readOnly={b} required={b}>
            <Editable.Preview />
            <Editable.Input />
            <Editable.EditTrigger />
            <Editable.SubmitTrigger />
          </Editable.Root>
          <FileUpload.Root disabled={b} invalid={b} required={b} maxFiles={b ? 2 : 1}>
            <FileUpload.Dropzone>
              <FileUpload.Trigger>t</FileUpload.Trigger>
            </FileUpload.Dropzone>
            <FileUpload.ClearTrigger>c</FileUpload.ClearTrigger>
            <FileUpload.HiddenInput />
          </FileUpload.Root>
          <Carousel.Root slideCount={2} loop={b} autoplay={b}>
            <Carousel.ItemGroup>
              <Carousel.Item index={0}>0</Carousel.Item>
              <Carousel.Item index={1}>1</Carousel.Item>
            </Carousel.ItemGroup>
            <Carousel.PrevTrigger />
            <Carousel.Indicator index={0} />
            <Carousel.Indicator index={1} />
            <Carousel.AutoplayTrigger />
          </Carousel.Root>
          <Toggle.Root defaultPressed={b} disabled={b}>
            <Toggle.Indicator fallback="off">on</Toggle.Indicator>
          </Toggle.Root>
          <ToggleGroup.Root defaultValue={b ? ["a"] : []} multiple={b} disabled={b}>
            <ToggleGroup.Item value="a">a</ToggleGroup.Item>
          </ToggleGroup.Root>
          <Steps.Root count={2} defaultStep={b ? 1 : 0} linear={b}>
            <Steps.List>
              <Steps.Item index={0}>
                <Steps.Trigger>
                  <Steps.Indicator>
                    <Steps.CompleteIndicator />
                  </Steps.Indicator>
                </Steps.Trigger>
                <Steps.Separator />
              </Steps.Item>
              <Steps.Item index={1}>
                <Steps.Trigger>b</Steps.Trigger>
              </Steps.Item>
            </Steps.List>
            <Steps.Content index={0}>a</Steps.Content>
            <Steps.Content index={1}>b</Steps.Content>
            <Steps.PrevTrigger>p</Steps.PrevTrigger>
            <Steps.NextTrigger asChild>
              <Button>n</Button>
            </Steps.NextTrigger>
          </Steps.Root>
          <PinInput.Root count={2} defaultValue={b ? "12" : "1"} invalid={b} disabled={b} mask={b} otp={b}>
            <PinInput.Label>l</PinInput.Label>
            <PinInput.Control>
              <PinInput.Input readOnly={b} required={b} />
            </PinInput.Control>
          </PinInput.Root>
          <QrCode.Root value="a">
            <QrCode.Frame>
              <QrCode.Pattern />
            </QrCode.Frame>
          </QrCode.Root>
          <Clipboard.Root value="a">
            <Clipboard.Input disabled={b} />
            <Clipboard.Trigger disabled={b}>
              <Clipboard.Indicator />
            </Clipboard.Trigger>
          </Clipboard.Root>
          <Sidebar.Provider>
            <Sidebar.Root>
              <Sidebar.MenuButton active={b} href="#">
                a
              </Sidebar.MenuButton>
            </Sidebar.Root>
            <Sidebar.Trigger disabled={b} />
          </Sidebar.Provider>
        </section>
      ))}
    </div>
  );
}
