package dev.hongduc.portfolio.common;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/** Class-level because the rule needs two fields; the error is reported on endedOn. */
@Target(ElementType.TYPE)
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = DateRangeValidator.class)
public @interface ValidDateRange {

	String message() default "End date must not be before the start date";

	Class<?>[] groups() default {};

	Class<? extends Payload>[] payload() default {};
}
