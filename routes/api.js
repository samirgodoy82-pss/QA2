'use strict';

const mongoose = require('mongoose');

module.exports = function (app) {

  const issueSchema = new mongoose.Schema({
    project: String,
    issue_title: { type: String, required: true },
    issue_text: { type: String, required: true },
    created_by: { type: String, required: true },
    assigned_to: String,
    status_text: String,
    created_on: Date,
    updated_on: Date,
    open: Boolean
  });

  const Issue = mongoose.model('Issue', issueSchema);

  app.route('/api/issues/:project')

    .post(async (req, res) => {
      const project = req.params.project;
      const { issue_title, issue_text, created_by, assigned_to = "", status_text = "" } = req.body;

      if (!issue_title || !issue_text || !created_by)
        return res.json({ error: 'required field(s) missing' });

      const issue = new Issue({
        project,
        issue_title,
        issue_text,
        created_by,
        assigned_to,
        status_text,
        created_on: new Date(),
        updated_on: new Date(),
        open: true
      });

      await issue.save();
      return res.json(issue);
    })

    .get(async (req, res) => {
      const project = req.params.project;
      const filters = { project, ...req.query };
      const issues = await Issue.find(filters).exec();
      return res.json(issues);
    })

    .put(async (req, res) => {
      const project = req.params.project;
      const { _id, ...fields } = req.body;

      if (!_id) return res.json({ error: 'missing _id' });

      const hasUpdates = Object.values(fields).some(v => v !== '' && v !== undefined);
      if (!hasUpdates) return res.json({ error: 'no update field(s) sent', _id });

      try {
        fields.updated_on = new Date();
        const updated = await Issue.findOneAndUpdate({ _id, project }, fields, { new: true });

        if (!updated) return res.json({ error: 'could not update', _id });
        return res.json({ result: 'successfully updated', _id });

      } catch {
        return res.json({ error: 'could not update', _id });
      }
    })

    .delete(async (req, res) => {
      const { _id } = req.body;

      if (!_id) return res.json({ error: 'missing _id' });

      try {
        const deleted = await Issue.findByIdAndDelete(_id);
        if (!deleted) return res.json({ error: 'could not delete', _id });
        return res.json({ result: 'successfully deleted', _id });

      } catch {
        return res.json({ error: 'could not delete', _id });
      }
    });
};
