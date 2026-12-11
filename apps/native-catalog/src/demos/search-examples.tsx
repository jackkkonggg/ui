import React from "react"

import { ComboExample, CommandExample } from "./search-pickers"
import { QuestionnaireExample } from "./search-questionnaire"

export const searchExamples = {
  "combobox-basic": () => <ComboExample name="basic" />,
  "combobox-multiple": () => <ComboExample name="multiple" />,
  "combobox-clear": () => <ComboExample name="clear" />,
  "combobox-groups": () => <ComboExample name="groups" />,
  "combobox-custom": () => <ComboExample name="custom" />,
  "combobox-invalid": () => <ComboExample name="invalid" />,
  "combobox-disabled": () => <ComboExample name="disabled" />,
  "combobox-auto-highlight": () => <ComboExample name="auto-highlight" />,
  "combobox-popup": () => <ComboExample name="popup" />,
  "combobox-input-group": () => <ComboExample name="input-group" />,
  "command-basic": () => <CommandExample name="basic" />,
  "command-shortcuts": () => <CommandExample name="shortcuts" />,
  "command-groups": () => <CommandExample name="groups" />,
  "command-scrollable": () => <CommandExample name="scrollable" />,
  "questionnaire-multiple": () => <QuestionnaireExample kind="multiple" />,
  "questionnaire-freeform": () => <QuestionnaireExample kind="freeform" />,
  "questionnaire-skip": () => <QuestionnaireExample kind="skip" />,
  "questionnaire-shortcuts": () => <QuestionnaireExample kind="shortcuts" />,
  "questionnaire-validation": () => <QuestionnaireExample kind="validation" />,
  "questionnaire-controlled": () => <QuestionnaireExample kind="controlled" />,
  "questionnaire-resume": () => <QuestionnaireExample kind="resume" />,
  "questionnaire-conditional": () => (
    <QuestionnaireExample kind="conditional" />
  ),
  "questionnaire-navigation-state": () => (
    <QuestionnaireExample kind="navigation-state" />
  ),
  "questionnaire-progress": () => <QuestionnaireExample kind="progress" />,
  "questionnaire-animated": () => <QuestionnaireExample kind="animated" />,
  "questionnaire-card": () => <QuestionnaireExample kind="card" />,
  "questionnaire-dialog": () => <QuestionnaireExample kind="dialog" />,
}
