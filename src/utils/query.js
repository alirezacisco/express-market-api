class Query {
  constructor(queryObj, queryStr) {
    this.queryObj = queryObj;
    this.queryStr = queryStr;
  }

  filter() {
    const queryObject = { ...this.queryStr }
    const excludedFields = ['sort', 'page', 'limit', 'fields'];
    excludedFields.forEach(el => delete queryObject[el]);
    let queryString = JSON.stringify(queryObject);
    queryString = queryString.replace(/\b(gte|gt|lte|lt)\b/g, match => `$${match}`);

    this.queryObj = this.queryObj.find(JSON.parse(queryString));
    return this;
  }

  sort() {
    let sort;
    if (!this.queryStr.sort) {
      sort = '-createdAt';
    } else {
      sort = this.queryStr.sort.split(',').join(' ');
    }
    this.queryObj = this.queryObj.sort(sort);
    return this;
  }

  limitFields() {
    let fields;
    if (this.queryStr.fields) {
      fields = this.queryStr.fields.split(',').join(' ');
    } else {
      fields = '-__v';
    }
    this.queryObj = this.queryObj.select(fields);
    return this;
  }

  paginate() {
    const page = this.queryObj.page || 1;
    const limit = this.queryObj.limit || 40;
    const skip = (page - 1) * limit;

    this.queryObj = this.queryObj.skip(skip).limit(limit);

    return this;
  }
}

export default Query;