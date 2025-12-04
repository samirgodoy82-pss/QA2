const chaiHttp = require('chai-http');
const chai = require('chai');
const assert = chai.assert;
const server = require('../server');

chai.use(chaiHttp);

let testId;

suite('Functional Tests', function () {

  test('Create issue with every field', function (done) {
    chai.request(server)
      .post('/api/issues/testproj')
      .send({
        issue_title: "title",
        issue_text: "text",
        created_by: "creator",
        assigned_to: "Sam",
        status_text: "In progress"
      })
      .end((err, res) => {
        assert.equal(res.status, 200);
        testId = res.body._id;
        done();
      });
  });

  test('Create issue with required fields', function (done) {
    chai.request(server)
      .post('/api/issues/testproj')
      .send({
        issue_title: "t",
        issue_text: "x",
        created_by: "me"
      })
      .end((err, res) => {
        assert.equal(res.body.assigned_to, "");
        assert.equal(res.body.status_text, "");
        done();
      });
  });

  test('Create issue missing required fields', function (done) {
    chai.request(server)
      .post('/api/issues/testproj')
      .send({})
      .end((err, res) => {
        assert.equal(res.body.error, 'required field(s) missing');
        done();
      });
  });

  test('View issues', function (done) {
    chai.request(server)
      .get('/api/issues/testproj')
      .end((err, res) => {
        assert.isArray(res.body);
        done();
      });
  });

  test('View issues with one filter', function (done) {
    chai.request(server)
      .get('/api/issues/testproj?open=true')
      .end((err, res) => {
        assert.isArray(res.body);
        done();
      });
  });

  test('View issues with multiple filters', function (done) {
    chai.request(server)
      .get('/api/issues/testproj?open=true&created_by=creator')
      .end((err, res) => {
        assert.isArray(res.body);
        done();
      });
  });

  test('Update one field', function (done) {
    chai.request(server)
      .put('/api/issues/testproj')
      .send({ _id: testId, issue_text: "updated" })
      .end((err, res) => {
        assert.equal(res.body.result, "successfully updated");
        done();
      });
  });

  test('Update multiple fields', function (done) {
    chai.request(server)
      .put('/api/issues/testproj')
      .send({ _id: testId, issue_text: "ok", status_text: "resolved" })
      .end((err, res) => {
        assert.equal(res.body.result, "successfully updated");
        done();
      });
  });

  test('Update missing _id', function (done) {
    chai.request(server)
      .put('/api/issues/testproj')
      .send({ issue_title: "test" })
      .end((err, res) => {
        assert.equal(res.body.error, 'missing _id');
        done();
      });
  });

  test('Update with no fields', function (done) {
    chai.request(server)
      .put('/api/issues/testproj')
      .send({ _id: testId })
      .end((err, res) => {
        assert.equal(res.body.error, 'no update field(s) sent');
        done();
      });
  });

  test('Update invalid _id', function (done) {
    chai.request(server)
      .put('/api/issues/testproj')
      .send({ _id: "123456", issue_text: "x" })
      .end((err, res) => {
        assert.equal(res.body.error, 'could not update');
        done();
      });
  });

  test('Delete an issue', function (done) {
    chai.request(server)
      .delete('/api/issues/testproj')
      .send({ _id: testId })
      .end((err, res) => {
        assert.equal(res.body.result, "successfully deleted");
        done();
      });
  });

  test('Delete invalid _id', function (done) {
    chai.request(server)
      .delete('/api/issues/testproj')
      .send({ _id: "invalidid" })
      .end((err, res) => {
        assert.equal(res.body.error, 'could not delete');
        done();
      });
  });

  test('Delete missing _id', function (done) {
    chai.request(server)
      .delete('/api/issues/testproj')
      .send({})
      .end((err, res) => {
        assert.equal(res.body.error, 'missing _id');
        done();
      });
  });
});
