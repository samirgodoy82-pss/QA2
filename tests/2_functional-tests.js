const chaiHttp = require('chai-http');
const chai = require('chai');
const assert = chai.assert;
const server = require('../server');

chai.use(chaiHttp);

let testId; // para usar entre tests

suite('Functional Tests', function () {

  test('Create an issue with every field: POST', function (done) {
    chai.request(server)
      .post('/api/issues/test')
      .send({
        issue_title: "title",
        issue_text: "text",
        created_by: "tester",
        assigned_to: "Sam",
        status_text: "In progress"
      })
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body.issue_title, "title");
        assert.equal(res.body.issue_text, "text");
        assert.equal(res.body.created_by, "tester");
        assert.equal(res.body.assigned_to, "Sam");
        assert.equal(res.body.status_text, "In progress");
        testId = res.body._id;
        done();
      });
  });

  test('Create an issue with only required fields: POST', function (done) {
    chai.request(server)
      .post('/api/issues/test')
      .send({
        issue_title: "req only",
        issue_text: "text",
        created_by: "me"
      })
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body.assigned_to, "");
        assert.equal(res.body.status_text, "");
        done();
      });
  });

  test('Create an issue missing required fields: POST', function (done) {
    chai.request(server)
      .post('/api/issues/test')
      .send({
        issue_title: "no text"
      })
      .end(function (err, res) {
        assert.equal(res.body.error, 'required field(s) missing');
        done();
      });
  });

  test('View issues on a project: GET', function (done) {
    chai.request(server)
      .get('/api/issues/test')
      .end(function (err, res) {
        assert.isArray(res.body);
        done();
      });
  });

  test('View issues on a project with one filter: GET', function (done) {
    chai.request(server)
      .get('/api/issues/test?open=true')
      .end(function (err, res) {
        assert.isArray(res.body);
        done();
      });
  });

  test('View issues with multiple filters: GET', function (done) {
    chai.request(server)
      .get('/api/issues/test?open=true&created_by=tester')
      .end(function (err, res) {
        assert.isArray(res.body);
        done();
      });
  });

  test('Update one field on an issue: PUT', function (done) {
    chai.request(server)
      .put('/api/issues/test')
      .send({
        _id: testId,
        issue_text: "updated"
      })
      .end(function (err, res) {
        assert.equal(res.body.result, "successfully updated");
        assert.equal(res.body._id, testId);
        done();
      });
  });

  test('Update multiple fields on an issue: PUT', function (done) {
    chai.request(server)
      .put('/api/issues/test')
      .send({
        _id: testId,
        issue_title: "new title",
        status_text: "resolved"
      })
      .end(function (err, res) {
        assert.equal(res.body.result, "successfully updated");
        done();
      });
  });

  test('Update an issue with missing _id: PUT', function (done) {
    chai.request(server)
      .put('/api/issues/test')
      .send({
        issue_title: "fail"
      })
      .end(function (err, res) {
        assert.equal(res.body.error, "missing _id");
        done();
      });
  });

  test('Update with no fields to update: PUT', function (done) {
    chai.request(server)
      .put('/api/issues/test')
      .send({ _id: testId })
      .end(function (err, res) {
        assert.equal(res.body.error, "no update field(s) sent");
        done();
      });
  });

  test('Update with invalid _id: PUT', function (done) {
    chai.request(server)
      .put('/api/issues/test')
      .send({ _id: "123456789", issue_text: "x" })
      .end(function (err, res) {
        assert.equal(res.body.error, "could not update");
        done();
      });
  });

  test('Delete an issue: DELETE', function (done) {
    chai.request(server)
      .delete('/api/issues/test')
      .send({ _id: testId })
      .end(function (err, res) {
        assert.equal(res.body.result, "successfully deleted");
        done();
      });
  });

  test('Delete with invalid _id: DELETE', function (done) {
    chai.request(server)
      .delete('/api/issues/test')
      .send({ _id: "abc123" })
      .end(function (err, res) {
        assert.equal(res.body.error, "could not delete");
        done();
      });
  });

  test('Delete with missing _id: DELETE', function (done) {
    chai.request(server)
      .delete('/api/issues/test')
      .send({})
      .end(function (err, res) {
        assert.equal(res.body.error, "missing _id");
        done();
      });
  });

});
