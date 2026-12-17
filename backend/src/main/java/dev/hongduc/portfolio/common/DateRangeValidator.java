package dev.hongduc.portfolio.common;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

class DateRangeValidator implements ConstraintValidator<ValidDateRange, HasDateRange> {

	@Override
	public boolean isValid(HasDateRange value, ConstraintValidatorContext context) {
		if (value == null || value.startedOn() == null || value.endedOn() == null
				|| !value.endedOn().isBefore(value.startedOn())) {
			return true;
		}
		context.disableDefaultConstraintViolation();
		context.buildConstraintViolationWithTemplate(context.getDefaultConstraintMessageTemplate())
				.addPropertyNode("endedOn")
				.addConstraintViolation();
		return false;
	}
}
